import { Controller, Get, Query, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { InternalApiService } from './internal-api.service';
import { GetInquiriesDto } from './dto/get-inquiries.dto';
import { InquiriesListResponseDto, InquiryResponseDto } from './dto/inquiry-response.dto';

@ApiTags('Internal API')
@Controller('internal')
export class InternalApiController {
  constructor(private readonly internalApiService: InternalApiService) {}

  @Get('inquiries')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: '구매 상담 내역 조회',
    description: '구매 상담 내역을 검색 및 필터링하여 조회합니다.' 
  })
  @ApiResponse({ 
    status: 200, 
    description: '구매 상담 내역 조회 성공',
    type: InquiriesListResponseDto
  })
  async getInquiries(
    @Query() getInquiriesDto: GetInquiriesDto,
  ): Promise<InquiriesListResponseDto> {
    return this.internalApiService.getInquiries(getInquiriesDto);
  }

  @Get('inquiries/by-phone')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: '전화번호로 구매 상담 내역 조회',
    description: '전화번호로 구매 상담 내역을 검색합니다.' 
  })
  @ApiResponse({ 
    status: 200, 
    description: '구매 상담 내역 조회 성공',
    type: [InquiryResponseDto]
  })
  async getInquiriesByPhone(
    @Query('phoneNumber') phoneNumber: string,
  ): Promise<InquiryResponseDto[]> {
    return this.internalApiService.findByPhoneNumber(phoneNumber);
  }
}