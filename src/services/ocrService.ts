import axios from 'axios';

const BASE_URL = 'https://95jsgqqv-5002.inc1.devtunnels.ms';

export interface OcrImageFile {
  uri: string;
  name?: string;
  type?: string;
}

export interface ExtractRegistrationResponse {
  success?: boolean;
  [key: string]: unknown;
}

export const extractRegistration = async (
  images: OcrImageFile | OcrImageFile[],
): Promise<ExtractRegistrationResponse> => {
  const formData = new FormData();
  const imageList = Array.isArray(images) ? images : [images];

  imageList.forEach((image, index) => {
    formData.append('images', {
      uri: image.uri,
      name: image.name || `image_${index}.jpg`,
      type: image.type || 'image/jpeg',
    } as OcrImageFile);
  });

  const {data} = await axios.post<ExtractRegistrationResponse>(
    `${BASE_URL}/api/extract/registration`,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      maxBodyLength: Infinity,
    },
  );

  return data;
};
