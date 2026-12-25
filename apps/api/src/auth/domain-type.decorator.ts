import { SetMetadata } from "@nestjs/common";
import type { CompanyDomainType } from "@erp/types";

export const REQUIRED_DOMAIN_TYPES = "required_domain_types";

export const RequireDomainType = (...domainTypes: CompanyDomainType[]) =>
  SetMetadata(REQUIRED_DOMAIN_TYPES, domainTypes);
