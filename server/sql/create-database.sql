-- Run once in SSMS as an administrator. This does not create credentials or change existing data.
USE [master];
GO
IF DB_ID(N'NewSmile') IS NULL
    EXEC(N'CREATE DATABASE [NewSmile]');
GO
USE [NewSmile];
GO
-- Optional local setup for a dedicated SQL login already created in SSMS.
IF SUSER_ID(N'NewSmileApp') IS NOT NULL
BEGIN
    IF USER_ID(N'NewSmileApp') IS NULL
        CREATE USER [NewSmileApp] FOR LOGIN [NewSmileApp] WITH DEFAULT_SCHEMA = [dbo];
    GRANT CONNECT, CREATE TABLE TO [NewSmileApp];
    GRANT ALTER, SELECT, INSERT, UPDATE, DELETE, REFERENCES ON SCHEMA::dbo TO [NewSmileApp];
END;
GO
