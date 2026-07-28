import Routes from '@configs/Routes';

import OnBoarding from '@container/OnBoarding';
import Login from '@container/LoginAndSignUp/Login';
import ForgetPassword from '@container/LoginAndSignUp/ForgetPassword';
import RecoveryPassword from '@container/LoginAndSignUp/RecoveryPassword';
import ChangePasswordSuccessful from '@container/LoginAndSignUp/ChangePasswordSuccessful';
import SignUp from '@container/LoginAndSignUp/SignUp';
import SoftwareSelectionScreen from '@container/LoginAndSignUp/SignUp/SoftwareSelectionScreen';
import SignupBasicInformation from '@container/LoginAndSignUp/SignUp/SignupBasicInformation';
import SignupStep2 from '@container/LoginAndSignUp/SignUp/SignupStep2';
import SignupStep3 from '@container/LoginAndSignUp/SignUp/SignupStep3';
import VerifyPhoneNumber from '@container/LoginAndSignUp/VerifyPhoneNumber';
import SignUpSuccessful from '@container/LoginAndSignUp/SignUpSuccessful';
import WorkProfile from '@container/UpdateProfile/WorkProfile';
import OtherInformation from '@container/UpdateProfile/OtherInformation';
import BasicInformation from '@container/UpdateProfile/BasicInformation';
import SentVerifySuccessful from '@container/UpdateProfile/SentVerifySuccessful';
import MainTab from '@navigation/MainTab';
import AiLanding from '@container/AiLanding';
import AiChat from '@container/AiChat';
import Notification from '@container/Notification';
import Consults from '@container/Consults';
import ConsultDetail from '@container/ConsultDetail';
import VideoCall from '@container/VideoCall';
import CallReportProblem from '@container/CallReportProblem';
import Schedule from '@container/Schedule';
import SelectAddress from '@container/SelectAddress';
import PastConsultsFilter from '@container/PastConsultsFilter';
import PrivateCareLiveChat from '@container/PrivateCareLiveChat';
import PastConsultDetail from '@container/PastConsultsDetail';
import WriteAnAnswer from '@container/WriteAnAnswer';
import ShareMedication from '@container/PrivateCareLiveChat/ShareMedication';
import FinanceReport from '@container/MyWorkFinanceReport/FinanceReport';
import WithdrawHistory from '@container/MyWorkFinanceReport/WithdrawHistory';
import IncomeReport from '@container/MyWorkFinanceReport/IncomeReport';
import MyWorkTopics from '@container/MyWorkTopics/MyWorkTopics';
import TopicDetails from '@container/MyWorkTopics/TopicDetails';
import TopicCreate from '@container/MyWorkTopics/TopicCreate';
import TopicAddCondition from '@container/MyWorkTopics/TopicAddCondition';
import HealthGuide from '@container/MyWorkHealthGuideTips/HealthGuide';
import HealthGuideSavedDetail from '@container/MyWorkHealthGuideTips/HealthGuideSavedDetail';
import VideoCallConnected from '@container/VideoCallConnected';
import HealthTips from '@container/MyWorkHealthGuideTips/HealthTips';
import HealthTipsCreate from '@container/MyWorkHealthGuideTips/HealthTipsCreate';
import BankDeposit from '@container/Account/BankDeposit';
import BankDepositAddNew from '@container/Account/BankDepositAddNew';
import AccountInviteExpert from '@container/Account/AccountInviteExpert';
import EndCall from '@container/EndCall';
import FreeConsults from '@container/FreeConsults';
import MyWorkNetwork from '@container/MyWork/MyWorkNetwork';
import HealthGuideCreate from '@container/MyWorkHealthGuideTips/HealthGuideCreate';
import MyWorkLibrary from '@container/MyWork/MyWorkLibrary';
import WorkProfileManagement from '@container/MyWork/WorkProfileManagement';
import ServicesManagement from '@container/MyWork/ServicesManagement/ServicesManagement';
import SendMessage from '@container/MyWork/ServicesManagement/SendMessage';
import OnlineAppointment from '@container/MyWork/ServicesManagement/OnlineAppointment';
import SetWorkingDay from '@container/MyWork/ServicesManagement/SetWorkingDay';
import SetWorkingTime from '@container/MyWork/ServicesManagement/SetWorkingTime';
import FreeConsultDetail from '@container/FreeConsultDetail';
import Search from '@container/Search';
import RecentSearch from '@container/RecentSearch';
import SearchResult from '@container/SearchResult';
import SearchSpecialDoctor from '@container/SearchSpecial/SearchSpecialDoctor';
import SearchDoctorResults from '@container/SearchSpecial/SearchDoctorResults';
import ConditionsAndSymptoms from '@container/SearchSpecial/ConditionsAndSymptoms';
import Medications from '@container/SearchSpecial/Medications';
import MedicationDetail from '@container/SearchSpecial/MedicationDetail';
import SearchSpecialHospital from '@container/SearchSpecial/Hospitals';
import TipDetail from '@container/HealthFeed/TipDetail';
import HospitalDetail from '@container/SearchSpecial/HospitalDetail';
import DoctorFilter from '@container/DoctorFilter';
import TopicDetail from '@container/HealthFeed/TopicDetail';
import TopicDetailConditions from '@container/HealthFeed/TopicDetailConditions';
import ChatDetail from '@container/PrivateChat/ChatDetail';
import TaskstForToday from '../components/Home/ConsultForToday';
import PricePlanStep from '@container/LoginAndSignUp/SignUp/PricePlanStep';
import SignupAddonItems from '@container/LoginAndSignUp/SignUp/SignupAddonItems';
import PatientStack from '@navigation/PatientStack';
import PatientList from '@container/PatientList';
import PatientCreate from '@container/PatientCreate';
import PatientStep2 from '@container/PatientCreate/PatientStep2';
import PatientStep3 from '@container/PatientCreate/PatientStep3';
import Waitinglist from '@container/Dashboard/Waitinglist';
import PatientWizardForm from '@container/PatientCreate/PatientWizardForm';
import UploadPatientDocument from '@container/UploadPatientDocument';
import PrescriptionScreen from '@container/Prescription/PrescriptionScreen';
import recentPatient from '@container/PatientList/recentPatient';
import followupPatient from '@container/PatientList/followupPatient';
import therapyPatient from '@container/PatientList/therapyPatient';
import dropoutPatient from '@container/PatientList/dropoutPatient';
import waitingList from '@container/PatientList/waitingList';
import Setting from '@container/Setting';
import PatientFormSettings from '@container/Setting/Patient/PatientFormSettings';
import UniqueIdSettingsList from '@container/Setting/UniqueIdSettingsList';
import EditUniqueIdSetting from '@container/Setting/UniqueIdSettingsList/EditUniqueIdSetting';
import AddEditPrescription from '@container/Prescription/AddEditPrescription';
import Wallet from '@container/Wallet';
import walletChart from '@container/Wallet/walletChart';
import TherapyList from '@container/TherapyList';
import advisedTherapyList from '@container/TherapyList/advisedTherapyList';
import ConsultationDepartment from '@container/Setting/ConsultationDepartment';
import AddEditDepartment from '@container/Setting/ConsultationDepartment/AddEditDepartment';
import User from '@container/Setting/User';
import AddEditUser from '@container/Setting/User/AddEditUser';
import AddEditTherapyCategory from '@container/Setting/TherapyCategory/AddEditTherapyCategory';
import TherapyCategory from '@container/Setting/TherapyCategory';
import TherapyMaster from '@container/Setting/TherapyMaster';
import AddEditTherapyMaster from '@container/Setting/TherapyMaster/AddEditTherapyMaster';
import AddMasterTherapyPackage from '@container/Setting/MasterTherapyPackage/AddMasterTherapyPackage';
import MasterTherapyPackage from '@container/Setting/MasterTherapyPackage';
import AddEditRole from '@container/Setting/Role/AddEditRole';
import ChangePassword from '@container/Setting/ChangePassword';
import Role from '@container/Setting/Role';
import MyProfile from '@container/Setting/User/MyProfile';
import AccountStack from '@navigation/AccountStack';
import HospitalProfile from '@container/Setting/HospitalProfile';
import DoctorProfile from '@container/Setting/DoctorProfile';
import BranchAddOrUpdate from '@container/Setting/Branch/BranchAddOrUpdate';
import Branch from '@container/Setting/Branch';
import AddEditBill from '@container/Billing/AddEditBill';
import Billing from '@container/Billing';
import PatientVisit from '@container/PatientVisit';
import SignupWizardForm from '@container/LoginAndSignUp/SignUp/Wizard/SignupWizardForm';
import MySubscriptionPlan from '@container/Setting/MySubscriptionPlan';
import Addons from '@container/Setting/Addons';
import PaymentScreen from '@container/Setting/PaymentScreen';
import PaymentSuccess from '@container/Setting/PaymentSuccess';
import PatientSettings from '@container/Setting/Patient/PatientSettings';
import MasterSourcePanel from '@container/Setting/MasterSourcePanel';
import AddEditSourcePanel from '@container/Setting/MasterSourcePanel/AddEditSourcePanel';
import SmsWhatsappList from '@container/Setting/SmsWhatsappList';
import WhatsappMsgSettings from '@container/Setting/WhatsappMsgSettings';
import SmsMsgSettings from '@container/Setting/SmsMsgSettings';
import PrintSetting from '@container/Setting/PrintSetting';
import CalendarView from '@container/CalendarView';
import Appointment from '@container/Appointment';
import AddEditTherapyRoom from '@container/Setting/TherapyRoom/AddEditTherapyRoom';
import TherapyRoom from '@container/Setting/TherapyRoom';
import AppointmentSetting from '@container/Setting/AppointmentSetting';
import AddEditLeadSource from '@container/Setting/MasterLeadSource/AddEditLeadSource';
import MasterLeadSource from '@container/Setting/MasterLeadSource';
import PatientAnalytics from '@container/Analytics/PatientAnalytics';
import Analytics from '@container/Analytics';
import BillView from '@container/Billing/BillView';
import PdfScreen from '@container/PdfScreen';
import ViewPrescription from '@container/Prescription/ViewPrescription';
import SubDepartment from '@container/Setting/ConsultationDepartment/SubDepartment';
import AddEditSubDepartment from '@container/Setting/ConsultationDepartment/AddEditSubDepartment';
import HistoryFormGroupList from '@container/Setting/HistoryFormMaster/HistoryFormGroupList';
import AddEditHistoryFormGroup from '@container/Setting/HistoryFormMaster/AddEditHistoryFormGroup';
import HistoryFormGroupVisibility from '@container/Setting/HistoryFormMaster/HistoryFormGroupVisibility';

import PurchaseBillList from '@container/inventory/purchaseBill/index';
import AddEditPurchaseBill from '@container/inventory/purchaseBill/AddEditPurchaseBill';
import PurchaseBillView from '@container/inventory/purchaseBill/PurchaseBillView';
import PurchaseOrderList from '@container/inventory/purchaseOrder/index';
import AddEditPurchaseOrder from '@container/inventory/purchaseOrder/AddEditPurchaseOrder';
import PurchaseOrderView from '@container/inventory/purchaseOrder/PurchaseOrderView';
import PurchaseReturnList from '@container/inventory/purchaseReturn/index';
import PurchaseReturnView from '@container/inventory/purchaseReturn/PurchaseReturnView';
import MedicineStock from '@container/inventory/MedicineStock';
import StockValues from '@container/inventory/stockValues';
import StockHistory from '@container/inventory/stockHistory';
import StockStatement from '@container/inventory/stockStatement';

const screenConfigs = [
  {
    name: Routes.OnBoarding,
    component: OnBoarding,
    options: {headerShown: false},
  },
  {
    name: Routes.MainTab,
    component: MainTab,
    options: {headerShown: false},
  },
  {
    name: Routes.AiLandingModal,
    component: AiLanding,
    options: {
      headerShown: false,
      presentation: 'modal',
      cardOverlayEnabled: true,
      gestureEnabled: true,
    },
  },
  {
    name: Routes.AiChat,
    component: AiChat,
    options: {headerShown: true, headerTitle: 'AI Chat'},
  },
  {
    name: Routes.AccountStack,
    component: AccountStack,
    options: {headerShown: false},
  },
  {
    name: Routes.PatientStack,
    component: PatientStack,
  },
  {
    name: Routes.Login,
    component: Login,
    options: {headerShown: false},
  },
  {
    name: Routes.ForgetPassword,
    component: ForgetPassword,
    // options: {headerShown: false},
  },
  {
    name: Routes.RecoveryPassword,
    component: RecoveryPassword,
    options: {headerShown: false},
  },
  {
    name: Routes.ChangePasswordSuccessful,
    component: ChangePasswordSuccessful,
    options: {headerShown: false},
  },
  {
    name: Routes.SignUp,
    component: SignUp,
    // options: {headerShown: false},
  },
  {
    name: Routes.VerifyPhoneNumber,
    component: VerifyPhoneNumber,
    // options: {headerShown: false},
  },
  {
    name: Routes.SoftwareSelectionScreen,
    component: SoftwareSelectionScreen,
    // options: {headerShown: false},
  },
  {
    name: Routes.PricePlanStep,
    component: PricePlanStep,
    // options: {headerShown: false},
  },
  {
    name: Routes.SignupBasicInformation,
    component: SignupBasicInformation,
    // options: {headerShown: false},
  },
  {
    name: Routes.SignupStep2,
    component: SignupStep2,
    // options: {headerShown: false},
  },
  {
    name: Routes.SignupStep3,
    component: SignupStep3,
    // options: {headerShown: false},
  },
  {
    name: Routes.SignupAddonItems,
    component: SignupAddonItems,
    // options: {headerShown: false},
  },
  {
    name: Routes.SignUpSuccessful,
    component: SignUpSuccessful,
    // options: {headerShown: false},
  },
  {
    name: Routes.BasicInformation,
    component: BasicInformation,
    // options: {headerShown: false},
  },
  {
    name: Routes.WorkProfile,
    component: WorkProfile,
    options: {headerShown: false},
  },
  {
    name: Routes.OtherInformation,
    component: OtherInformation,
    options: {headerShown: false},
  },
  {
    name: Routes.SentVerifySuccessful,
    component: SentVerifySuccessful,
    options: {headerShown: false},
  },
  {
    name: Routes.PatientList,
    component: PatientList,
  },
  {
    name: Routes.PatientCreate,
    component: PatientWizardForm,
  },
  {
    name: Routes.UploadPatientDocument,
    component: UploadPatientDocument,
  },
  {
    name: Routes.PatientStep2,
    component: PatientStep2,
  },
  {
    name: Routes.PatientStep3,
    component: PatientStep3,
  },
  {
    name: Routes.Notification,
    component: Notification,
  },
  {
    name: Routes.Consult,
    component: Consults,
    options: {headerShown: false},
  },
  {
    name: Routes.ConsultDetail,
    component: ConsultDetail,
  },
  {
    name: Routes.PastConsultDetail,
    component: PastConsultDetail,
  },
  {
    name: Routes.VideoCall,
    component: VideoCall,
    options: {headerShown: false},
  },
  {
    name: Routes.CallReportProblem,
    component: CallReportProblem,
  },
  {
    name: Routes.Schedule,
    component: Schedule,
  },
  {
    name: Routes.SelectAddress,
    component: SelectAddress,
  },
  {
    name: Routes.PastConsultsFilter,
    component: PastConsultsFilter,
  },
  {
    name: Routes.PrivateCareLiveChat,
    component: PrivateCareLiveChat,
  },
  {
    name: Routes.ShareMedication,
    component: ShareMedication,
  },
  {
    name: Routes.WriteAnAnswer,
    component: WriteAnAnswer,
  },
  {
    name: Routes.FinanceReport,
    component: FinanceReport,
  },
  {
    name: Routes.WithdrawHistory,
    component: WithdrawHistory,
  },
  {
    name: Routes.IncomeReport,
    component: IncomeReport,
  },
  {
    name: Routes.MyWorkTopics,
    component: MyWorkTopics,
  },
  {
    name: Routes.HealthGuide,
    component: HealthGuide,
  },
  {
    name: Routes.HealthGuideSavedDetail,
    component: HealthGuideSavedDetail,
    options: {headerShown: false},
  },
  {
    name: Routes.TipDetail,
    component: TipDetail,
    options: {headerShown: false},
  },
  {
    name: Routes.TopicDetail,
    component: TopicDetail,
    options: {headerShown: false},
  },
  {
    name: Routes.HealthTips,
    component: HealthTips,
  },
  {
    name: Routes.HealthTipsCreate,
    component: HealthTipsCreate,
  },
  {
    name: Routes.HealthGuideCreate,
    component: HealthGuideCreate,
  },
  {
    name: Routes.MyWorkLibrary,
    component: MyWorkLibrary,
  },
  {
    name: Routes.MyWorkNetwork,
    component: MyWorkNetwork,
  },
  {
    name: Routes.ServicesManagement,
    component: ServicesManagement,
  },
  {
    name: Routes.SendMessage,
    component: SendMessage,
  },
  {
    name: Routes.OnlineAppointment,
    component: OnlineAppointment,
  },
  {
    name: Routes.SetWorkingDay,
    component: SetWorkingDay,
  },
  {
    name: Routes.SetWorkingTime,
    component: SetWorkingTime,
  },
  {
    name: Routes.WorkProfileManagement,
    component: WorkProfileManagement,
  },
  {
    name: Routes.BankDeposit,
    component: BankDeposit,
  },
  {
    name: Routes.BankDepositAddNew,
    component: BankDepositAddNew,
  },
  {
    name: Routes.AccountInviteExpert,
    component: AccountInviteExpert,
  },
  {
    name: Routes.TopicDetails,
    component: TopicDetails,
    options: {headerShown: false},
  },
  {
    name: Routes.TopicDetailConditions,
    component: TopicDetailConditions,
  },
  {
    name: Routes.TopicCreate,
    component: TopicCreate,
  },
  {
    name: Routes.TopicAddCondition,
    component: TopicAddCondition,
    options: {headerShown: false},
  },
  {
    name: Routes.VideoCallConnected,
    component: VideoCallConnected,
    options: {headerShown: false},
  },
  {
    name: Routes.EndCall,
    component: EndCall,
    options: {headerShown: false},
  },
  {
    name: Routes.FreeConsults,
    component: FreeConsults,
    options: {headerShown: false},
  },
  {
    name: Routes.FreeConsultDetail,
    component: FreeConsultDetail,
  },
  {
    name: Routes.Search,
    component: Search,
  },
  {
    name: Routes.RecentSearch,
    component: RecentSearch,
  },
  {
    name: Routes.SearchResult,
    component: SearchResult,
  },
  {
    name: Routes.SearchSpecialDoctor,
    component: SearchSpecialDoctor,
  },
  {
    name: Routes.SearchDoctorResults,
    component: SearchDoctorResults,
  },
  {
    name: Routes.ConditionsAndSymptoms,
    component: ConditionsAndSymptoms,
  },
  {
    name: Routes.Medications,
    component: Medications,
    options: {headerShown: false},
  },
  {
    name: Routes.MedicationDetail,
    component: MedicationDetail,
    options: {headerShown: false},
  },
  {
    name: Routes.SearchSpecialHospital,
    component: SearchSpecialHospital,
    options: {headerShown: false},
  },
  {
    name: Routes.HospitalDetail,
    component: HospitalDetail,
    options: {headerShown: false},
  },
  {
    name: Routes.DoctorFilter,
    component: DoctorFilter,
  },
  {
    name: Routes.ChatDetail,
    component: ChatDetail,
  },
  {
    name: Routes.Waitinglist,
    component: Waitinglist,
  },
  {
    name: Routes.prescription,
    component: PrescriptionScreen,
  },
  {
    name: Routes.PatientVisit,
    component: PatientVisit,
  },
  {
    name: Routes.BillingAddOrUpdate,
    component: AddEditBill,
  },
  {
    name: Routes.BillList,
    component: Billing,
  },
  {
    name: Routes.BillView,
    component: BillView,
  },
  {
    name: Routes.addEditPrescription,
    component: AddEditPrescription,
  },
  {
    name: Routes.ViewPrescription,
    component: ViewPrescription,
  },
  {
    name: Routes.recentpatient,
    component: recentPatient,
  },
  {
    name: Routes.followupPatient,
    component: followupPatient,
  },
  {
    name: Routes.advisedTherapyList,
    component: advisedTherapyList,
  },
  {
    name: Routes.dropoutPatient,
    component: dropoutPatient,
  },
  {
    name: Routes.waitingList,
    component: waitingList,
  },
  {
    name: Routes.wallet,
    component: Wallet,
  },
  {
    name: Routes.walletChart,
    component: walletChart,
  },
  {
    name: Routes.TherapyList,
    component: TherapyList,
  },
  {
    name: Routes.setting.main,
    component: Setting,
  },
  {
    name: Routes.setting.patientFormSettings,
    component: PatientFormSettings,
  },
  {
    name: Routes.setting.AppointmentSetting,
    component: AppointmentSetting,
  },
  {
    name: Routes.setting.addtherapyPackage,
    component: AddMasterTherapyPackage,
  },
  {
    name: Routes.setting.masterTherapyPackage,
    component: MasterTherapyPackage,
  },
  {
    name: Routes.setting.uniqueIdSettingsList,
    component: UniqueIdSettingsList,
  },
  {
    name: Routes.setting.editUniqueIdSettings,
    component: EditUniqueIdSetting,
  },
  {
    name: Routes.setting.consultationDepartment,
    component: ConsultationDepartment,
  },
  {
    name: Routes.setting.AddEditconsultationDepartment,
    component: AddEditDepartment,
  },
  {
    name: Routes.setting.SubDepartment,
    component: SubDepartment,
  },
  {
    name: Routes.setting.AddEditSubDepartment,
    component: AddEditSubDepartment,
  },
  {
    name: Routes.setting.UserList,
    component: User,
  },
  {
    name: Routes.setting.AddEditUser,
    component: AddEditUser,
  },
  {
    name: Routes.setting.AddEditTherapyCategory,
    component: AddEditTherapyCategory,
  },
  {
    name: Routes.setting.TherapyCategoryList,
    component: TherapyCategory,
  },
  {
    name: Routes.setting.AddEditTherapyRoom,
    component: AddEditTherapyRoom,
  },
  {
    name: Routes.setting.TherapyRoomList,
    component: TherapyRoom,
  },
  {
    name: Routes.setting.AddEditMasterTherapy,
    component: AddEditTherapyMaster,
  },
  {
    name: Routes.setting.MasterTherapyList,
    component: TherapyMaster,
  },
  {
    name: Routes.setting.AddEditRole,
    component: AddEditRole,
  },
  {
    name: Routes.setting.MasterRoles,
    component: Role,
  },
  {
    name: Routes.setting.ChangePassword,
    component: ChangePassword,
  },
  {
    name: Routes.setting.MyProfile,
    component: MyProfile,
  },
  {
    name: Routes.setting.HospitalProfile,
    component: HospitalProfile,
  },
  {
    name: Routes.setting.DoctorProfile,
    component: DoctorProfile,
  },
  {
    name: Routes.setting.BranchAddOrUpdate,
    component: BranchAddOrUpdate,
  },
  {
    name: Routes.setting.BranchList,
    component: Branch,
  },
  {
    name: Routes.SignupWizardForm,
    component: SignupWizardForm,
  },
  {
    name: Routes.setting.MySubscriptionPlan,
    component: MySubscriptionPlan,
  },
  {
    name: Routes.setting.Addons,
    component: Addons,
  },
  {
    name: Routes.setting.PaymentScreen,
    component: PaymentScreen,
  },
  {
    name: Routes.setting.PaymentSuccess,
    component: PaymentSuccess,
  },
  {
    name: Routes.setting.PatientSettings,
    component: PatientSettings,
  },
  {
    name: Routes.setting.AddEditSourcePanel,
    component: AddEditSourcePanel,
  },
  {
    name: Routes.setting.MasterSourcePanelList,
    component: MasterSourcePanel,
  },
  {
    name: Routes.setting.AddEditLeadSource,
    component: AddEditLeadSource,
  },
  {
    name: Routes.setting.MasterLeadSourceList,
    component: MasterLeadSource,
  },
  {
    name: Routes.setting.SmsWhatsappList,
    component: SmsWhatsappList,
  },
  {
    name: Routes.setting.WhatsappMsgSettings,
    component: WhatsappMsgSettings,
  },
  {
    name: Routes.setting.SmsMsgSettings,
    component: SmsMsgSettings,
  },
  {
    name: Routes.setting.PrintTemplates,
    component: PrintSetting,
  },
  {
    name: Routes.setting.HistoryFormGroupList,
    component: HistoryFormGroupList,
  },
  {
    name: Routes.setting.AddEditHistoryFormGroup,
    component: AddEditHistoryFormGroup,
  },
  {
    name: Routes.setting.HistoryFormGroupVisibility,
    component: HistoryFormGroupVisibility,
  },
  {
    name: Routes.CalendarView,
    component: CalendarView,
  },
  {
    name: Routes.Appointment,
    component: Appointment,
  },
  {
    name: Routes.analytics.main,
    component: Analytics,
  },
  {
    name: Routes.analytics.PatientAnalytics,
    component: PatientAnalytics,
  },
  {
    name: Routes.PrintScreen,
    component: PdfScreen,
  },
  {
    name: Routes.PurchaseBillList,
    component: PurchaseBillList,
  },
  {
    name: Routes.AddEditPurchaseBill,
    component: AddEditPurchaseBill,
  },
  {
    name: Routes.PurchaseBillView,
    component: PurchaseBillView,
  },
  {
    name: Routes.PurchaseOrderList,
    component: PurchaseOrderList,
  },
  {
    name: Routes.AddEditPurchaseOrder,
    component: AddEditPurchaseOrder,
  },
  {
    name: Routes.PurchaseOrderView,
    component: PurchaseOrderView,
  },
  {
    name: Routes.PurchaseReturnList,
    component: PurchaseReturnList,
  },
  {
    name: Routes.PurchaseReturnView,
    component: PurchaseReturnView,
  },
  {
    name: Routes.MedicineStock,
    component: MedicineStock,
  },
  {
    name: Routes.StockValues,
    component: StockValues,
  },
  {
    name: Routes.StockHistory,
    component: StockHistory,
  },
  {
    name: Routes.StockStatement,
    component: StockStatement,
  },
];
export default screenConfigs;
