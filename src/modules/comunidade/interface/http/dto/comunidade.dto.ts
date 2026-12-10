import { ArrayMinSize, IsArray, IsIn, IsInt, IsOptional, IsString, IsUUID, Max, MaxLength, Min, MinLength } from 'class-validator';

export class PublicacaoDto {
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  content?: string;

  @IsIn(['public', 'private'])
  visibility!: 'public' | 'private';

  @IsArray()
  @ArrayMinSize(1)
  @IsUUID('all', { each: true })
  placeIds!: string[];

  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  mentionIds?: string[];
}

export class EditarPublicacaoDto {
  @IsOptional()
  @IsString()
  @MaxLength(500)
  content?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  rating?: number;

  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  mediaOrder?: string[];
}

export class ComentarioDto {
  @IsString()
  @MinLength(1)
  @MaxLength(500)
  content!: string;

  @IsOptional()
  @IsUUID('4')
  parentId?: string;
}

export class DenunciaDto {
  @IsUUID('4')
  categoryId!: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @IsOptional()
  @IsUUID('4')
  postId?: string;

  @IsOptional()
  @IsUUID('4')
  commentId?: string;

  @IsOptional()
  @IsUUID('4')
  reviewId?: string;

  @IsOptional()
  @IsUUID('4')
  reportedUserId?: string;
}
