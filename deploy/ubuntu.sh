#!/usr/bin/env bash
# For a fresh Ubuntu 24.04 VM. Run as root with the assigned public IPv4 address.
set -euo pipefail
cd "$(dirname "$0")"
ip="${1:?Public IPv4 required}"
[[ $EUID == 0 && -s new-smile.jar && -s /etc/new-smile/mail.env ]]
python3 -c 'import ipaddress,sys; assert ipaddress.IPv4Address(sys.argv[1]).is_global' "$ip"
for field in SMTP_HOST SMTP_PORT SMTP_USER SMTP_PASS SMTP_FROM; do
    grep -q "^$field=." /etc/new-smile/mail.env || { echo "Missing $field"; exit 1; }
done
chmod 600 /etc/new-smile/mail.env
export DEBIAN_FRONTEND=noninteractive
apt-get update
apt-get install -y openjdk-21-jre-headless postgresql nginx snapd curl openssl
systemctl enable --now postgresql nginx
id newsmile &>/dev/null || useradd --system --user-group --home-dir /opt/new-smile --shell /usr/sbin/nologin newsmile
install -d -m 755 /opt/new-smile /var/www/new-smile
install -d -m 700 /etc/new-smile /var/backups/new-smile
if [[ ! -e /etc/new-smile/app.env ]]; then
    [[ -s /etc/new-smile/bootstrap.env ]] || { echo 'Missing bootstrap.env'; exit 1; }
    chmod 600 /etc/new-smile/bootstrap.env
    secret=$(openssl rand -hex 32)
    runuser -u postgres -- psql -v ON_ERROR_STOP=1 -X -d postgres <<SQL
CREATE ROLE newsmile LOGIN PASSWORD '$secret';
CREATE DATABASE newsmile OWNER newsmile;
SQL
    (umask 077
    cat > /etc/new-smile/app.env <<ENV
HOST=127.0.0.1
PORT=5000
SPRING_PROFILES_ACTIVE=postgres
SERVER_FORWARD_HEADERS_STRATEGY=native
DB_URL=jdbc:postgresql://127.0.0.1:5432/newsmile
DB_USER=newsmile
DB_PASSWORD=$secret
ENV
    )
    unset secret
fi
install -m 644 new-smile.jar /opt/new-smile/clinic.jar.next
mv /opt/new-smile/clinic.jar.next /opt/new-smile/clinic.jar
install -m 644 new-smile.service /etc/systemd/system/new-smile.service
install -d /etc/systemd/system/new-smile.service.d
if [[ -f /etc/new-smile/bootstrap.env ]]; then
    printf '[Service]\nEnvironmentFile=/etc/new-smile/bootstrap.env\n' >/etc/systemd/system/new-smile.service.d/bootstrap.conf
fi
start_clinic() {
    systemctl daemon-reload
    systemctl enable new-smile
    systemctl restart new-smile
    for _ in {1..90}; do
        if curl -fs http://127.0.0.1:5000/api/health | grep -q '"online"'; then return 0; fi
        sleep 2
    done
    echo "Startup failed. Inspect journalctl -u new-smile"
    return 1
}
start_clinic
[[ $(runuser -u postgres -- psql -XAt -d newsmile -c 'SELECT count(*) FROM administrators') == 1 ]]
if [[ -f /etc/new-smile/bootstrap.env ]]; then
    rm /etc/new-smile/bootstrap.env /etc/systemd/system/new-smile.service.d/bootstrap.conf
    start_clinic
fi
install -m 750 backup.sh /etc/cron.daily/new-smile
if [[ ! -x /snap/bin/certbot ]]; then snap install --classic certbot; fi
if [[ ! -s /etc/letsencrypt/live/new-smile/fullchain.pem ]]; then
    sed -n '1,/^}$/p' nginx.conf | sed "s/__IP__/$ip/g" >/etc/nginx/conf.d/new-smile.conf
    nginx -t && systemctl reload nginx
    /snap/bin/certbot certonly --non-interactive --agree-tos --register-unsafely-without-email \
        --cert-name new-smile --preferred-profile shortlived --webroot -w /var/www/new-smile \
        --ip-address "$ip" --deploy-hook 'systemctl reload nginx'
fi
sed "s/__IP__/$ip/g" nginx.conf >/etc/nginx/conf.d/new-smile.conf
nginx -t
systemctl reload nginx
echo "Check https://$ip from outside this host."
