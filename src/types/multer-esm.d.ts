// KAN-416: tipagem mínima do multer (sem @types/multer) para import ESM default.
declare module 'multer' {
  import type { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
  interface Multer {
    memoryStorage(): NonNullable<MulterOptions['storage']>;
  }
  const multer: Multer;
  export default multer;
}
