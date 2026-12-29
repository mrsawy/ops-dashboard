import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import {
  DEFAULT_REQUEST_PAGE_SIZE,
  MAX_REQUEST_PAGE_SIZE,
  MAX_REQUEST_SEARCH_LENGTH,
} from '../constants/request-list.constants.js';
import { RequestSortField, SortOrder } from '../enums/request-sort-field.enum.js';
import { RequestStatus } from '../enums/request-status.enum.js';

/** What decides which requests are listed, and in what order. Shared by the list and the export. */
export class FilterRequestsDto {
  /** Matches the request ID, the customer or the provider. */
  @IsOptional()
  @IsString()
  @MaxLength(MAX_REQUEST_SEARCH_LENGTH)
  search?: string;

  @IsOptional()
  @IsEnum(RequestStatus)
  status?: RequestStatus;

  @IsOptional()
  @IsEnum(RequestSortField)
  sort: RequestSortField = RequestSortField.CreatedAt;

  @IsOptional()
  @IsEnum(SortOrder)
  order: SortOrder = SortOrder.Desc;
}

export class ListRequestsDto extends FilterRequestsDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(MAX_REQUEST_PAGE_SIZE)
  pageSize: number = DEFAULT_REQUEST_PAGE_SIZE;
}
