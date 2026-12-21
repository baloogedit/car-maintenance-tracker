-- Javitas: a torolt (soft delete) jarmu VIN-je ne maradjon foglalt.
--
-- Eddig a szurt egyedi index (20261103120000_nullable_unique_javitas) minden
-- kitoltott VIN-re ellenorzott, a torolt jarmuvekere is. A torles csak deletedAt-ot
-- tolt ki (a sor a szinkron miatt megmarad), ezert ugyanazt az autot torles utan
-- nem lehetett ujra felvenni (409 VALUE_TAKEN). Most az egyediseg csak az elo
-- jarmuvekre vonatkozik: elo jarmunel tovabbra is egyedi a VIN.
--
-- A torolt jarmu nem tamad fel (a szinkron REJECTED_STALE-t ad ra), igy nem
-- fordulhat elo, hogy egy visszaallitas utan ket elo jarmunek legyen azonos VIN-je.
-- A Prisma a szurt indexet nem latja, a semaban tovabbra sincs @unique.

BEGIN TRY

BEGIN TRAN;

DROP INDEX [Vehicle_vin_key] ON [dbo].[Vehicle];
CREATE UNIQUE NONCLUSTERED INDEX [Vehicle_vin_key] ON [dbo].[Vehicle]([vin])
  WHERE [vin] IS NOT NULL AND [deletedAt] IS NULL;

COMMIT TRAN;

END TRY
BEGIN CATCH

IF @@TRANCOUNT > 0
BEGIN
    ROLLBACK TRAN;
END;
THROW

END CATCH