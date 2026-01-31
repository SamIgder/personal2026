-- CreateTable
CREATE TABLE "GeneratedPlan" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "intakeId" TEXT NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "confidence" TEXT NOT NULL,
    "assumptions" TEXT,
    "openQuestions" TEXT,
    "planJson" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "GeneratedPlan_intakeId_fkey" FOREIGN KEY ("intakeId") REFERENCES "ProjectIntake" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "GeneratedPlan_intakeId_idx" ON "GeneratedPlan"("intakeId");

-- CreateIndex
CREATE UNIQUE INDEX "GeneratedPlan_intakeId_version_key" ON "GeneratedPlan"("intakeId", "version");
