import { Controller, Get, HttpCode, Param, Post, Query, StreamableFile } from '@nestjs/common';
import { UserRole } from 'ops-shared';
import { FilterRequestsDto, ListRequestsDto } from 'ops-shared/dto';
import { RequireRole } from '@/common/http/access.decorator';
import { ExportRequestsService } from '@/requests/application/services/export-requests.service';
import { RequestQueriesService } from '@/requests/application/services/request-queries.service';
import { RequestTransitionsService } from '@/requests/application/services/request-transitions.service';

@Controller('requests')
export class RequestsController {
  constructor(
    private readonly queries: RequestQueriesService,
    private readonly transitions: RequestTransitionsService,
    private readonly exports: ExportRequestsService,
  ) {}

  @Get()
  list(@Query() query: ListRequestsDto) {
    return this.queries.list(query);
  }

  // Fixed paths come before `:id`, which would match them too.
  @Get('summary')
  summary() {
    return this.queries.summarize();
  }

  @Get('export')
  export(@Query() filter: FilterRequestsDto): StreamableFile {
    return new StreamableFile(Buffer.from(this.exports.toCsv(filter), 'utf8'), {
      type: 'text/csv; charset=utf-8',
      disposition: 'attachment; filename="requests.csv"',
    });
  }

  @Get(':id')
  details(@Param('id') id: string) {
    return this.queries.getDetails(id);
  }

  @Post(':id/cancel')
  @HttpCode(200)
  @RequireRole(UserRole.OperationsAdmin)
  cancel(@Param('id') id: string) {
    return this.transitions.cancel(id);
  }
}
