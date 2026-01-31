-- CreateTable
CREATE TABLE "Plan" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "intakeId" TEXT NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "planData" TEXT NOT NULL,
    "questionnaire" TEXT NOT NULL,
    "aiId" TEXT NOT NULL,
    "confidence" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Plan_intakeId_fkey" FOREIGN KEY ("intakeId") REFERENCES "ProjectIntake" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "Plan_intakeId_idx" ON "Plan"("intakeId");

-- CreateIndex
CREATE UNIQUE INDEX "Plan_intakeId_version_key" ON "Plan"("intakeId", "version");
