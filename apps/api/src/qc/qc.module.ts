import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { QcWorkspaceController } from "./qc-workspace.controller";
import { QcOperationsService } from "./qc-operations.service";

@Module({
  imports: [AuthModule],
  controllers: [QcWorkspaceController],
  providers: [QcOperationsService]
})
export class QcModule {}
