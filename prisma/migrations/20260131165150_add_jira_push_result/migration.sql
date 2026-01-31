-- CreateTable
CREATE TABLE "JiraPushResult" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "intakeId" TEXT NOT NULL,
    "planVersion" INTEGER NOT NULL,
    "issues" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "errors" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "JiraPushResult_intakeId_planVersion_fkey" FOREIGN KEY ("intakeId", "planVersion") REFERENCES "Plan" ("intakeId", "version") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "JiraPushResult_intakeId_idx" ON "JiraPushResult"("intakeId");

-- CreateIndex
CREATE UNIQUE INDEX "JiraPushResult_intakeId_planVersion_key" ON "JiraPushResult"("intakeId", "planVersion");
