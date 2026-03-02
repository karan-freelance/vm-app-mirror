import React, {memo, useContext, useEffect, useState} from 'react';
import {createStackNavigator} from '@react-navigation/stack';
import {Routes} from '@configs';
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
import {AuthContext} from '@context/AuthContext';
import {ActivityIndicator, StyleSheet, View} from 'react-native';
import {Colors} from '@configs';
import {getStorageData} from '@configs/authToken';
import {label} from '@configs/label';
import Waitinglist from '@container/Dashboard/Waitinglist';
import PatientWizardForm from '@container/PatientCreate/PatientWizardForm';
import PrescriptionScreen from '@container/Prescription/PrescriptionScreen';
import recentPatient from '@container/PatientList/recentPatient';
import followupPatient from '@container/PatientList/followupPatient';
import therapyPatient from '@container/PatientList/therapyPatient';
import dropoutPatient from '@container/PatientList/dropoutPatient';
import waitingList from '@container/PatientList/waitingList';
import AddTherapyPackage from '@container/Setting/MasterTherapyPackage/AddMasterTherapyPackage';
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
const Stack = createStackNavigator();

const RootStack = memo(() => {
  const {user, aloading} = useContext(AuthContext);
  const [initialRoute, setInitialRoute] = useState(null);

  const getInitialRoute = async () => {
    const checkLogin = await getStorageData(label.loginUser);
    if (!checkLogin) {
      const signUpStep = await getStorageData('signUpStep');
      if (signUpStep) {
        return signUpStep;
      }
      return Routes.OnBoarding;
    }
    return Routes.MainTab;
  };

  useEffect(() => {
    const fetchInitialRoute = async () => {
      try {
        const route = await getInitialRoute();
        setInitialRoute(route);
      } catch (error) {}
    };

    fetchInitialRoute();
  }, [user]);
  if (aloading || !initialRoute) {
    // Show a loader while checking authentication state
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="small" color={Colors.LogoColor} />
      </View>
    );
  }
  return (
    <Stack.Navigator initialRouteName={initialRoute}>
      <Stack.Screen
        name={Routes.OnBoarding}
        component={OnBoarding}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name={Routes.MainTab}
        component={MainTab}
        options={{headerShown: false}}
      />
      <Stack.Screen name={Routes.PatientStack} component={PatientStack} />
      <Stack.Screen
        name={Routes.Login}
        component={Login}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name={Routes.ForgetPassword}
        component={ForgetPassword}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name={Routes.RecoveryPassword}
        component={RecoveryPassword}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name={Routes.ChangePasswordSuccessful}
        component={ChangePasswordSuccessful}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name={Routes.SignUp}
        component={SignUp}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name={Routes.VerifyPhoneNumber}
        component={VerifyPhoneNumber}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name={Routes.SoftwareSelectionScreen}
        component={SoftwareSelectionScreen}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name={Routes.PricePlanStep}
        component={PricePlanStep}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name={Routes.SignupBasicInformation}
        component={SignupBasicInformation}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name={Routes.SignupStep2}
        component={SignupStep2}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name={Routes.SignupStep3}
        component={SignupStep3}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name={Routes.SignupAddonItems}
        component={SignupAddonItems}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name={Routes.SignUpSuccessful}
        component={SignUpSuccessful}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name={Routes.BasicInformation}
        component={BasicInformation}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name={Routes.WorkProfile}
        component={WorkProfile}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name={Routes.OtherInformation}
        component={OtherInformation}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name={Routes.SentVerifySuccessful}
        component={SentVerifySuccessful}
        options={{headerShown: false}}
      />
      <Stack.Screen name={Routes.PatientList} component={PatientList} />
      <Stack.Screen name={Routes.PatientCreate} component={PatientWizardForm} />
      <Stack.Screen name={Routes.PatientStep2} component={PatientStep2} />
      <Stack.Screen name={Routes.PatientStep3} component={PatientStep3} />
      <Stack.Screen name={Routes.Notification} component={Notification} />
      <Stack.Screen
        name={Routes.Consult}
        component={Consults}
        options={{headerShown: false}}
      />
      <Stack.Screen name={Routes.ConsultDetail} component={ConsultDetail} />
      <Stack.Screen
        name={Routes.PastConsultDetail}
        component={PastConsultDetail}
      />
      <Stack.Screen
        name={Routes.VideoCall}
        component={VideoCall}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name={Routes.CallReportProblem}
        component={CallReportProblem}
      />
      <Stack.Screen name={Routes.Schedule} component={Schedule} />
      <Stack.Screen name={Routes.SelectAddress} component={SelectAddress} />
      <Stack.Screen
        name={Routes.PastConsultsFilter}
        component={PastConsultsFilter}
      />
      <Stack.Screen
        name={Routes.PrivateCareLiveChat}
        component={PrivateCareLiveChat}
      />
      <Stack.Screen name={Routes.ShareMedication} component={ShareMedication} />
      <Stack.Screen name={Routes.WriteAnAnswer} component={WriteAnAnswer} />
      <Stack.Screen name={Routes.FinanceReport} component={FinanceReport} />
      <Stack.Screen name={Routes.WithdrawHistory} component={WithdrawHistory} />
      <Stack.Screen name={Routes.IncomeReport} component={IncomeReport} />
      <Stack.Screen name={Routes.MyWorkTopics} component={MyWorkTopics} />
      <Stack.Screen name={Routes.HealthGuide} component={HealthGuide} />
      <Stack.Screen
        name={Routes.HealthGuideSavedDetail}
        component={HealthGuideSavedDetail}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name={Routes.TipDetail}
        component={TipDetail}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name={Routes.TopicDetail}
        component={TopicDetail}
        options={{headerShown: false}}
      />
      <Stack.Screen name={Routes.HealthTips} component={HealthTips} />
      <Stack.Screen
        name={Routes.HealthTipsCreate}
        component={HealthTipsCreate}
      />
      <Stack.Screen
        name={Routes.HealthGuideCreate}
        component={HealthGuideCreate}
      />
      <Stack.Screen name={Routes.MyWorkLibrary} component={MyWorkLibrary} />
      <Stack.Screen name={Routes.MyWorkNetwork} component={MyWorkNetwork} />
      <Stack.Screen
        name={Routes.ServicesManagement}
        component={ServicesManagement}
      />
      <Stack.Screen name={Routes.SendMessage} component={SendMessage} />
      <Stack.Screen
        name={Routes.OnlineAppointment}
        component={OnlineAppointment}
      />
      <Stack.Screen name={Routes.SetWorkingDay} component={SetWorkingDay} />
      <Stack.Screen name={Routes.SetWorkingTime} component={SetWorkingTime} />
      <Stack.Screen
        name={Routes.WorkProfileManagement}
        component={WorkProfileManagement}
      />
      <Stack.Screen name={Routes.BankDeposit} component={BankDeposit} />
      <Stack.Screen
        name={Routes.BankDepositAddNew}
        component={BankDepositAddNew}
      />
      <Stack.Screen
        name={Routes.AccountInviteExpert}
        component={AccountInviteExpert}
      />
      <Stack.Screen
        name={Routes.TopicDetails}
        component={TopicDetails}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name={Routes.TopicDetailConditions}
        component={TopicDetailConditions}
      />
      <Stack.Screen name={Routes.TopicCreate} component={TopicCreate} />
      <Stack.Screen
        name={Routes.TopicAddCondition}
        component={TopicAddCondition}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name={Routes.VideoCallConnected}
        component={VideoCallConnected}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name={Routes.EndCall}
        component={EndCall}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name={Routes.FreeConsults}
        component={FreeConsults}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name={Routes.FreeConsultDetail}
        component={FreeConsultDetail}
      />
      <Stack.Screen name={Routes.Search} component={Search} />
      <Stack.Screen name={Routes.RecentSearch} component={RecentSearch} />
      <Stack.Screen name={Routes.SearchResult} component={SearchResult} />
      <Stack.Screen
        name={Routes.SearchSpecialDoctor}
        component={SearchSpecialDoctor}
      />
      <Stack.Screen
        name={Routes.SearchDoctorResults}
        component={SearchDoctorResults}
      />
      <Stack.Screen
        name={Routes.ConditionsAndSymptoms}
        component={ConditionsAndSymptoms}
      />
      <Stack.Screen
        name={Routes.Medications}
        component={Medications}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name={Routes.MedicationDetail}
        component={MedicationDetail}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name={Routes.SearchSpecialHospital}
        options={{headerShown: false}}
        component={SearchSpecialHospital}
      />
      <Stack.Screen
        name={Routes.HospitalDetail}
        options={{headerShown: false}}
        component={HospitalDetail}
      />
      <Stack.Screen name={Routes.DoctorFilter} component={DoctorFilter} />
      <Stack.Screen name={Routes.ChatDetail} component={ChatDetail} />
      <Stack.Screen name={Routes.Waitinglist} component={Waitinglist} />
      <Stack.Screen name={Routes.prescription} component={PrescriptionScreen} />
      <Stack.Screen
        name={Routes.addEditPrescription}
        component={AddEditPrescription}
      />
      <Stack.Screen name={Routes.recentpatient} component={recentPatient} />
      <Stack.Screen name={Routes.followupPatient} component={followupPatient} />
      <Stack.Screen
        name={Routes.advisedTherapyList}
        component={advisedTherapyList}
      />
      <Stack.Screen name={Routes.dropoutPatient} component={dropoutPatient} />
      <Stack.Screen name={Routes.waitingList} component={waitingList} />
      <Stack.Screen name={Routes.wallet} component={Wallet} />
      <Stack.Screen name={Routes.walletChart} component={walletChart} />
      <Stack.Screen name={Routes.TherapyList} component={TherapyList} />

      <Stack.Screen name={Routes.setting.main} component={Setting} />
      <Stack.Screen
        name={Routes.setting.patientFormSettings}
        component={PatientFormSettings}
      />
      <Stack.Screen
        name={Routes.setting.addtherapyPackage}
        component={AddTherapyPackage}
      />
      <Stack.Screen
        name={Routes.setting.uniqueIdSettingsList}
        component={UniqueIdSettingsList}
      />
      <Stack.Screen
        name={Routes.setting.editUniqueIdSettings}
        component={EditUniqueIdSetting}
      />
      <Stack.Screen
        name={Routes.setting.consultationDepartment}
        component={ConsultationDepartment}
      />
      <Stack.Screen
        name={Routes.setting.AddEditconsultationDepartment}
        component={AddEditDepartment}
      />
    </Stack.Navigator>
  );
});

export default RootStack;

const styles = StyleSheet.create({
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
