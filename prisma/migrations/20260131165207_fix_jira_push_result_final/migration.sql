-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_JiraPushResult" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "intakeId" TEXT NOT NULL,
    "planVersion" INTEGER NOT NULL,
    "issues" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "errors" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO "new_JiraPushResult" ("createdAt", "errors", "id", "intakeId", "issues", "planVersion", "status") SELECT "createdAt", "errors", "id", "intakeId", "issues", "planVersion", "status" FROM "JiraPushResult";
DROP TABLE "JiraPushResult";
ALTER TABLE "new_JiraPushResult" RENAME TO "JiraPushResult";
CREATE INDEX "JiraPushResult_intakeId_idx" ON "JiraPushResult"("intakeId");
CREATE UNIQUE INDEX "JiraPushResult_intakeId_planVersion_key" ON "JiraPushResult"("intakeId", "planVersion");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
