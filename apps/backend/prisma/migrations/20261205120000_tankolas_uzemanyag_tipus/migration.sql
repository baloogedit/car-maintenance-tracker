-- Tankolas: FuelLog.fuelType (mit tankolt), idegen kulccsal a FuelType kodtablara.
--
-- Miert kell: a Vehicle.fuelType egyerteku (LPG = benzin + LPG, HYBRID = benzin +
-- aram), igy a tankolasbol nem derult ki, hogy benzint vagy gazt toltottek. A
-- fogyasztast csak uzemanyagonkent kulon lehet szamolni.
--
-- Kezzel irt, adatmegorzo migracio: a meglevo tankolasok a jarmuvuk tipusat kapjak
-- (a hibrid benzint, mert eddig nem lehetett megkulonboztetni). Az oszlop utana
-- lesz NOT NULL. Az UPDATE es az ALTER COLUMN EXEC-ben fut, mert a Prisma az egesz
-- fajlt egy batchkent kuldi, es az SQL Server a batch forditasakor meg nem ismeri
-- az uj oszlopot ("Invalid column name").

ALTER TABLE [dbo].[FuelLog] ADD [fuelType] NVARCHAR(32) NULL;

EXEC(N'
UPDATE f
SET f.[fuelType] = CASE v.[fuelType] WHEN N''HYBRID'' THEN N''GASOLINE'' ELSE v.[fuelType] END
FROM [dbo].[FuelLog] f
JOIN [dbo].[Vehicle] v ON v.[id] = f.[vehicleId];
');

EXEC(N'ALTER TABLE [dbo].[FuelLog] ALTER COLUMN [fuelType] NVARCHAR(32) NOT NULL;');

ALTER TABLE [dbo].[FuelLog] ADD CONSTRAINT [FuelLog_fuelType_fkey] FOREIGN KEY ([fuelType]) REFERENCES [dbo].[FuelType]([code]) ON DELETE NO ACTION ON UPDATE NO ACTION;