import { QcCashEntryType, QcOrderStatus } from "@prisma/client";
import { ApiProperty } from "@nestjs/swagger";
import {
  IsEnum,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength
} from "class-validator";

const MONEY_PATTERN = /^-?\d{1,10}(?:\.\d{1,2})?$/;

export class CreateQcOrderDto {
  @ApiProperty({ example: "ORDER-1042" })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  externalOrderId!: string;

  @ApiProperty({ example: "store-001" })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  locationRef!: string;

  @ApiProperty({ example: "459.00" })
  @IsString()
  @Matches(/^\d{1,10}(?:\.\d{1,2})?$/)
  totalAmount!: string;
}

export class UpdateQcOrderStatusDto {
  @ApiProperty({ enum: QcOrderStatus })
  @IsEnum(QcOrderStatus)
  status!: QcOrderStatus;
}

export class CreateQcPickerDto {
  @ApiProperty({ example: "EMP-218" })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  employeeRef!: string;

  @ApiProperty({ example: "Asha Kumar" })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  displayName!: string;
}

export class CreateQcPickerAssignmentDto {
  @ApiProperty({ format: "uuid" })
  @IsString()
  @Matches(/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)
  orderId!: string;

  @ApiProperty({ format: "uuid" })
  @IsString()
  @Matches(/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)
  pickerId!: string;
}

export class UpdateQcPickerAssignmentStatusDto {
  @ApiProperty({ enum: ["PICKING", "COMPLETED", "CANCELLED"] })
  @IsIn(["PICKING", "COMPLETED", "CANCELLED"])
  status!: "PICKING" | "COMPLETED" | "CANCELLED";
}

export class CreateQcCashSessionDto {
  @ApiProperty({ example: "store-001" })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  locationRef!: string;

  @ApiProperty({ example: "2026-12-25" })
  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  businessDate!: string;

  @ApiProperty({ example: "500.00" })
  @IsString()
  @Matches(/^\d{1,10}(?:\.\d{1,2})?$/)
  openingFloat!: string;
}

export class CreateQcCashEntryDto {
  @ApiProperty({ enum: QcCashEntryType })
  @IsEnum(QcCashEntryType)
  entryType!: QcCashEntryType;

  @ApiProperty({ example: "125.00" })
  @IsString()
  @Matches(MONEY_PATTERN)
  amount!: string;

  @ApiProperty({ required: false, example: "RIDER-453" })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  reference?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string;

  @ApiProperty({ required: false, format: "uuid" })
  @IsOptional()
  @IsString()
  @Matches(/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)
  orderId?: string;
}

export class CloseQcCashSessionDto {
  @ApiProperty({ example: "723.50" })
  @IsString()
  @Matches(/^\d{1,10}(?:\.\d{1,2})?$/)
  countedCash!: string;
}
