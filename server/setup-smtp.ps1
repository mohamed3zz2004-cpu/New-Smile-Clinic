# Run interactively. Never put a mail password in the command line or a transcript.
$ErrorActionPreference = 'Stop'
$envPath = Join-Path $PSScriptRoot '.env'
if (!(Test-Path -LiteralPath $envPath -PathType Leaf)) { throw 'Create server/.env and restrict access to your Windows account first.' }

$allowed = @([System.Security.Principal.WindowsIdentity]::GetCurrent().User.Value, 'S-1-5-18', 'S-1-5-32-544')
$acl = Get-Acl -LiteralPath $envPath
$others = $acl.GetAccessRules($true, $true, [System.Security.Principal.SecurityIdentifier]) |
    Where-Object { $_.AccessControlType -eq 'Allow' -and $_.IdentityReference.Value -notin $allowed }
if ($others) { throw 'Restrict access to server/.env before storing mail credentials.' }

function Read-MailSetting([string]$label, [string]$defaultValue) {
    $value = (Read-Host "$label [$defaultValue]").Trim()
    if (!$value) { return $defaultValue }
    return $value
}

Write-Host 'New Smile | Booking confirmation email'
Write-Host 'Gmail: use a separate App Password from https://myaccount.google.com/apppasswords'
Write-Host 'Other providers: use your provider SMTP server and SMTP credential.'
Write-Host 'This saves the settings on this PC. No test email will be sent.'
$smtpServer = Read-MailSetting 'SMTP host' 'smtp.gmail.com'
if ([Uri]::CheckHostName($smtpServer) -ne 'Dns') { throw 'Enter a valid SMTP server hostname.' }
$port = Read-MailSetting 'Port (587 STARTTLS or 465 TLS)' '587'
if ($port -notmatch '^[1-9][0-9]{0,4}$' -or [int]$port -gt 65535) { throw 'Invalid port.' }
$user = (Read-Host 'SMTP username (full address for Gmail)').Trim()
if ($user -notmatch '^[!-~]+$' -or $user.Contains('\') -or $user.Contains('$'+'{')) { throw 'Invalid user.' }
$from = Read-MailSetting 'Verified sender address' $user
if ($from -notmatch '^[A-Za-z0-9_.+%-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$') { throw 'Invalid sender address.' }
Write-Host "The clinic will send mail from $from via $smtpServer on port $port."
if ((Read-Host 'Save these settings? Type YES or close to cancel') -ne 'YES') { return }
$secret = Read-Host 'Enter SMTP password or App Password (hidden)' -AsSecureString
try {
    $password = [pscredential]::new($user,$secret).GetNetworkCredential().Password
    if ($smtpServer -eq 'smtp.gmail.com') {
        $password = $password -replace '\s',''
        if ($password -notmatch '^[a-zA-Z0-9]{16}$') { throw 'Use a 16-character Gmail App Password.' }
    }
    if ($password -notmatch '^[!-~]+$' -or $password.Contains('$'+'{')) { throw 'Use environment variables for credentials with special whitespace or placeholders.' }
    $values = [ordered]@{SMTP_HOST=$smtpServer; SMTP_PORT=$port; SMTP_USER=$user; SMTP_FROM=$from; SMTP_PASS=$password.Replace('\','\\')}
    $content = [IO.File]::ReadAllLines($envPath) | Where-Object { $_ -notmatch '^\s*SMTP_(HOST|PORT|USER|PASS|FROM)\s*[:=]' }
    $settings = foreach ($key in $values.Keys) { "$key=$($values[$key])" }
    [IO.File]::WriteAllLines($envPath, [string[]](@($content) + @($settings)), [Text.UTF8Encoding]::new($false))
    Write-Host 'Saved in server/.env. Restart Spring Boot to load these settings.'
} finally {
    $secret.Dispose()
    $password = $null
    $settings = $null
    $content = $null
    $values = $null
}
