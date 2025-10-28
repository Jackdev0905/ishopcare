import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { PublicApiService } from './public-api.service';
import { CreateInquiryDto } from './dto/create-inquiry.dto';
import { CreateInquiryResponseDto } from './dto/create-inquiry-response.dto';

@ApiTags('Public API')
@Controller('public')
export class PublicApiController {
  constructor(private readonly publicApiService: PublicApiService) {}

  @Post('inquiry')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: '구매 상담 등록',
    description: '구매 상담 정보를 등록합니다.' 
  })
  @ApiResponse({ 
    status: 201, 
    description: '구매 상담 등록 성공',
    type: CreateInquiryResponseDto
  })
  @ApiResponse({ 
    status: 400, 
    description: '유효하지 않은 입력값' 
  })
  async createInquiry(
    @Body() createInquiryDto: CreateInquiryDto,
  ): Promise<CreateInquiryResponseDto> {
    return this.publicApiService.createInquiry(createInquiryDto);
  }
}