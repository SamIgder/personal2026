-- CreateTable
CREATE TABLE "ProjectIntake" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "problemStatement" TEXT NOT NULL,
    "goals" TEXT NOT NULL,
    "nonGoals" TEXT,
    "stakeholders" TEXT,
    "systemsAffected" TEXT,
    "timeline" TEXT,
    "risks" TEXT,
    "designLinks" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
