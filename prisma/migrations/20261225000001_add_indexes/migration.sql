-- CreateIndex
CREATE INDEX "AuthLog_createdAt_idx" ON "AuthLog"("createdAt");

-- CreateIndex
CREATE INDEX "AuthLog_email_idx" ON "AuthLog"("email");

-- CreateIndex
CREATE INDEX "LensItem_sku_idx" ON "LensItem"("sku");

-- CreateIndex
CREATE INDEX "LensItem_lotNo_idx" ON "LensItem"("lotNo");

-- CreateIndex
CREATE INDEX "LensItem_expiryDate_idx" ON "LensItem"("expiryDate");

-- CreateIndex
CREATE INDEX "LensItem_quantity_createdAt_idx" ON "LensItem"("quantity", "createdAt");

-- CreateIndex
CREATE INDEX "StockMovement_createdAt_idx" ON "StockMovement"("createdAt");

-- CreateIndex
CREATE INDEX "PurchaseOrder_status_idx" ON "PurchaseOrder"("status");

-- CreateIndex
CREATE INDEX "PurchaseOrder_createdAt_idx" ON "PurchaseOrder"("createdAt");

-- CreateIndex
CREATE INDEX "OrCase_status_idx" ON "OrCase"("status");

-- CreateIndex
CREATE INDEX "OrCase_createdAt_idx" ON "OrCase"("createdAt");
