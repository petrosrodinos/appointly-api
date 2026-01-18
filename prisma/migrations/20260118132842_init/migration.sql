/*
  Warnings:

  - A unique constraint covering the columns `[employee_uuid]` on the table `account_employees` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "account_employees_employee_uuid_key" ON "account_employees"("employee_uuid");
