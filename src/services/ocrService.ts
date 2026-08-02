import axios from 'axios';

// const BASE_URL = 'https://95jsgqqv-5002.inc1.devtunnels.ms';
const BASE_URL = 'https://blogs-garcia-ignored-sega.trycloudflare.com';

export interface OcrImageFile {
  uri: string;
  name?: string;
  type?: string;
}

export interface OcrPageResult {
  confidence: number;
  detected_language: string;
  fields_found: number;
  source: string;
  success: boolean;
}

export interface OcrAdditionalInformation {
  lead_source: string | null;
  reference_from: string | null;
  reference_remarks: string | null;
  source_panel: string | null;
}

export interface OcrAddressDetails {
  address_line_1: string | null;
  area_locality: string | null;
  city_town: string | null;
  country: string | null;
  pincode: string | null;
  state: string | null;
}

export interface OcrIdProofDetails {
  expiry_date: string | null;
  id_proof_number: string | null;
  id_proof_photo: string | null;
  id_proof_type: string | null;
  issue_date: string | null;
}

export interface OcrIllnessHistory {
  duration: string | null;
  illness_medical_history: string | null;
  previous_treatment: string[];
  type_of_patient: string | null;
}

export interface OcrInsuranceDetails {
  insurance_details: string | null;
}

export interface OcrPaymentBilling {
  consulting_amount: string | null;
  discount_percent: string | null;
  paid_amount: string | null;
  payment_mode: string | null;
  print_payment_receipt: string | null;
  received_by: string | null;
  remark: string | null;
  total_amount: string | null;
  transaction_no: string | null;
}

export interface OcrPersonalInformation {
  age: string | null;
  date_of_birth: string | null;
  email_id: string | null;
  first_name: string | null;
  gender: string | null;
  last_name: string | null;
  marital_status: string | null;
  middle_name: string | null;
  occupation: string | null;
  profile_picture: string | null;
}

export interface OcrPhysicalData {
  blood_group: string | null;
  bmi: string | null;
  height: string | null;
  weight_kg: string | null;
}

export interface OcrRegistrationDetails {
  last_opd: string | null;
  last_uhid: string | null;
  registration_date: string | null;
  registration_time: string | null;
}

export interface OcrVitalData {
  blood_pressure: string | null;
  pulse_rate: string | null;
  spo2_percent: string | null;
  temperature_c: string | null;
}

export interface OcrStructuredRegistration {
  additional_information: OcrAdditionalInformation;
  address_details: OcrAddressDetails;
  form_type: string;
  id_proof_details: OcrIdProofDetails;
  illness_history: OcrIllnessHistory;
  insurance_details: OcrInsuranceDetails;
  payment_billing: OcrPaymentBilling;
  personal_information: OcrPersonalInformation;
  physical_data: OcrPhysicalData;
  registration_details: OcrRegistrationDetails;
  schema_version: string;
  source_files: string[];
  vital_data: OcrVitalData;
}

export interface ExtractRegistrationResponse {
  conflicts: unknown[];
  document_type: string;
  engine: string;
  pages: OcrPageResult[];
  structured: OcrStructuredRegistration;
  success: boolean;
}

export const extractRegistration = async (
  images: OcrImageFile | OcrImageFile[],
): Promise<ExtractRegistrationResponse> => {
  const formData = new FormData();
  const imageList = Array.isArray(images) ? images : [images];
  console.log('imageList - 1: ', imageList);

  imageList.forEach((image, index) => {
    formData.append('image', {
      uri: image.uri,
      name: image.name || `image_${index}.jpg`,
      type: image.type || 'image/jpeg',
    } as OcrImageFile);
  });
  console.log('formData: ', formData);

  const {data} = await axios.post<ExtractRegistrationResponse>(
    `${BASE_URL}/api/ocr`,
    formData,
    {
      headers: {
        'X-API-Key': 'rlSXcCkA1TgytJc3vZkFHzqg4X8o4PmjTjLYZ52jDvM',
        'Content-Type': 'multipart/form-data',
      },
      maxBodyLength: Infinity,
      maxContentLength: Infinity,
    },
  );

  return data;
};
