export const normalizeItem = (item, contextType) => {
  switch (contextType) {
    case 'patientall': {
      const caseData = item.current_case || {};
      const lastVisit = caseData.lastvisit || {};
      let diagnosisName;
      diagnosisName = lastVisit?.ayurved_diagnosis_name ?? '';
      if (!diagnosisName) {
        diagnosisName = lastVisit?.modern_diagnosis_name ?? '';
      }
      if (!diagnosisName) {
        diagnosisName = lastVisit?.modern_system_name ?? 'Not Specified';
      }
      const prescribedTherapies =
        lastVisit?.advice_therapies?.[0]?.group?.[0]?.item?.map(
          t => t.therapy?.name,
        ) ?? [];

      return {
        id: item.id,
        case_id: item.current_case_id,
        patient_id: item.id,
        photo: item.photopath ?? null,
        name:
          item.full_name ||
          `${item.first_name ?? ''} ${item.last_name ?? ''}`.trim(),
        initials: item.first_name?.[0]?.toUpperCase() ?? 'P',
        phone: [item.country_code, item.mobile_no].filter(Boolean).join('- '),
        wa_number: [item.wa_country_code, item.wa_number]
          .filter(Boolean)
          .join('- '),
        unique_id: item.unique_id ?? '-',
        date: caseData.case_date_time ?? '-',
        last_followup_date: lastVisit.date ?? '-',
        doctor_name: item.doctor_name ?? 'Not Assigned',
        department_name: item.department_name ?? 'Not Assigned',
        diagnosis: diagnosisName,
        therapy: prescribedTherapies.join(', ') ?? 'Not Prescribed',
        therapy_status: lastVisit.advice_therapy
          ? 'Prescribed'
          : 'Not Prescribed',
        lastRemarks: caseData.lastRemarks ?? 'No Remarks',
        next_followup: lastVisit.next_followup_date ?? 'Not Scheduled',
        has_insurance: lastVisit.has_ayush_policy ? 'Yes' : 'No',
        insurance_status: lastVisit.has_ayush_policy ? 'New' : 'N/A',
        insurance_status_name: lastVisit.insurance_status_name ?? 'New',
        visit_id: lastVisit?.id || null,
        dropout_reason: caseData?.lastRemarks ?? 'Not Specified',
        dropout_remark: caseData?.lastRemarks ?? 'Not Specified',
        balance: item.credit_balance ?? 0,
        overall_status: caseData.status_name ?? 'Unknown',
      };
    }
    case 'waitinglist': {
      const patientData = item.patient;
      const caseData = patientData.current_case || {};
      const lastVisit = caseData.lastvisit || {};
      let diagnosisName;
      diagnosisName = lastVisit?.ayurved_diagnosis_name ?? '';
      if (!diagnosisName) {
        diagnosisName = lastVisit?.modern_diagnosis_name ?? '';
      }
      if (!diagnosisName) {
        diagnosisName = lastVisit?.modern_system_name ?? 'Not Specified';
      }
      const prescribedTherapies =
        lastVisit?.advice_therapies?.[0]?.group?.[0]?.item?.map(
          t => t.therapy?.name,
        ) ?? [];

      return {
        id: item.id,
        name:
          patientData.full_name ||
          `${patientData.first_name ?? ''} ${
            patientData.last_name ?? ''
          }`.trim(),
        initials: patientData.first_name?.[0]?.toUpperCase() ?? 'P',
        phone: [patientData.country_code, patientData.mobile_no]
          .filter(Boolean)
          .join('- '),
        wa_number: [patientData.wa_country_code, patientData.wa_number]
          .filter(Boolean)
          .join('- '),
        unique_id: patientData.unique_id ?? '-',
        photo: patientData.photopath ?? null,
        patient_id: item.patient_id,
        case_id: item.case_id,
        date: item.date ?? '-',
        last_followup_date: lastVisit.date ?? '-',
        doctor_name: item?.doctor?.name ?? 'Not Assigned',
        department_name: item?.department?.name ?? 'Not Assigned',
        diagnosis: diagnosisName,
        therapy: prescribedTherapies.join(', ') ?? 'Not Prescribed',
        therapy_status: lastVisit.advice_therapy
          ? 'Prescribed'
          : 'Not Prescribed',
        lastRemarks: caseData?.lastRemarks ?? 'No Remarks',
        next_followup: lastVisit?.next_followup_date ?? 'Not Scheduled',
        has_insurance: lastVisit.has_ayush_policy ? 'Yes' : 'No',
        insurance_status: lastVisit.has_ayush_policy ? 'New' : 'N/A',
        insurance_status_name: lastVisit.insurance_status_name ? 'New' : 'N/A',
        visit_id: lastVisit?.id || null,
        dropout_reason: caseData?.lastRemarks ?? 'Not Specified',
        dropout_remark: caseData?.lastRemarks ?? 'Not Specified',
        balance: patientData.credit_balance ?? 0,
        overall_status: caseData.status_name ?? 'Unknown',
      };
    }
    case 'followup': {
      const patientData = item.patient || {};

      let diagnosisName;
      diagnosisName = item?.ayurved_diagnosis_name ?? '';
      if (!diagnosisName) {
        diagnosisName = item?.modern_diagnosis_name ?? '';
      }
      if (!diagnosisName) {
        diagnosisName = item?.modern_system_name ?? 'Not Specified';
      }

      // Flatten first therapy group data (if exists)
      const prescribedTherapies =
        item?.advice_therapies?.[0]?.group?.[0]?.item?.map(
          t => t.therapy?.name,
        ) ?? [];

      return {
        id: item.id,
        name:
          patientData.full_name ||
          `${patientData.first_name ?? ''} ${
            patientData.last_name ?? ''
          }`.trim(),
        initials: patientData.first_name?.[0]?.toUpperCase() ?? 'P',
        phone: [patientData.country_code, patientData.mobile_no]
          .filter(Boolean)
          .join('- '),
        wa_number: [patientData.wa_country_code, patientData.wa_number]
          .filter(Boolean)
          .join('- '),
        unique_id: patientData.unique_id ?? '-',
        photo: patientData.photopath ?? null,
        patient_id: item.patient_id,
        case_id: item.case_id,
        date: item.date ?? '-',
        last_followup_date: item.date ?? '-',
        doctor_name: patientData.doctor_name ?? 'Not Assigned',
        department_name: patientData.department_name ?? 'Not Assigned',
        diagnosis: diagnosisName,
        therapy: prescribedTherapies.join(', ') || 'Not Prescribed',
        therapy_status: item.advice_therapy ? 'Prescribed' : 'Not Prescribed',
        lastRemarks: item.policy_remarks || 'No Remarks',
        next_followup: item.next_followup_date || 'Not Scheduled',
        has_insurance: item.has_ayush_policy ? 'Yes' : 'No',
        insurance_status: item.has_ayush_policy ? 'New' : 'N/A',
        insurance_status_name: item?.insurance_status_name ? 'New' : 'N/A',
        visit_id: item.id || null,
        dropout_reason: item.policy_remarks || 'Not Specified',
        dropout_remark: item.policy_remarks || 'Not Specified',
        balance: patientData.credit_balance ?? 0,
        overall_status: item.status || 'Incomplete', // fallback to 'Incomplete' if not present
      };
    }

    default: {
      const followUp = item.followUp || {};
      const caseData = item.lastCaseData || {};
      const diagnosisName = caseData.diagnosis ?? 'Not Specified';

      return {
        id: item.id,
        patient_id: item.patient_id,
        case_id: item.case_id,
        name: item.name || 'N/A',
        initials: item.name?.[0]?.toUpperCase() ?? 'U',
        phone: item.phone || '-',
        photo: item.photopath ?? null,
        wa_number: item.wa_number || '-',
        unique_id: item.uhidNo || '-',
        date: item.lastPrescriptionDate || '-',
        last_followup_date: followUp.nextFollowupDate || '-',
        doctor_name: item.doctor_name || 'Not Assigned',
        department_name: item.department_name || 'Not Assigned',
        diagnosis: diagnosisName,
        therapy: caseData.prescribedTherapy?.join(', ') || 'Not Prescribed',
        therapy_status: caseData.therapyStatus || 'Unknown',
        lastRemarks: followUp.lastRemarks || 'No Remarks',
        next_followup: followUp.nextFollowupDate || 'Not Scheduled',
        has_insurance: item.insurance?.ayushClaim ? 'Yes' : 'No',
        insurance_status: item.insurance?.status || 'Unknown',
        insurance_status_name: item.insurance?.status || 'Unknown',
        dropout_reason: followUp.lastRemarks || 'Not Specified',
        dropout_remark: followUp.lastRemarks || 'Not Specified',
        balance: item.billing?.balance ?? 0,
        overall_status: item.status || 'Unknown',
        visit_id: item.id || null,
      };
    }
  }
};
