-- Plug-in hibrid kulon jarmutipus.
-- Miert kell: a sima (nem toltheto) hibrid csak benzint tankol, a plug-in hibrid
-- benzint es aramot is. Korabban a HYBRID mindkettot engedte, igy a nem toltheto
-- hibridnel is felajanlotta az aramot.

-- 1. Uj sor a kodtablaban
INSERT INTO [dbo].[FuelType] ([code], [name]) VALUES
    (N'PLUGIN_HYBRID', N'Plug-in hibrid');

-- 2. Amelyik hibridhez mar rogzitettek aramot, az csak plug-in lehet
-- (a rowversion valtozik, igy a mobil a kovetkezo szinkronnal megkapja).
UPDATE v
SET v.[fuelType] = N'PLUGIN_HYBRID', v.[updated_at] = SYSUTCDATETIME()
FROM [dbo].[Vehicle] v
WHERE v.[fuelType] = N'HYBRID'
  AND EXISTS (
    SELECT 1 FROM [dbo].[FuelLog] f
    WHERE f.[vehicleId] = v.[id] AND f.[fuelType] = N'ELECTRIC'
  );