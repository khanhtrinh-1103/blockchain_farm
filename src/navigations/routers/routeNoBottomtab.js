import AdminRoleManager from '../../screens/AdminScreen/AdminScreen';
import AdminScreen from '../../screens/AdminScreen/AdminScreen';
import AllRoomsScreen from '../../screens/AllRooms/AllRoomsScreen';
import ForgotPasswordScreen from '../../screens/Auth/ForgotPasswordScreen';
import LoginScreen from '../../screens/Auth/LoginScreen';
import OtpVerificationScreen from '../../screens/Auth/OtpVerificationModal';
import RegisterScreen from '../../screens/Auth/RegisterScreen';
import ResetPasswordScreen from '../../screens/Auth/ResetPasswordScreen';
import BluetoothApp from '../../screens/BluetoothApp/BluetoothApp';
import ChangePasswordScreen from '../../screens/ChangePassword/ChangePasswordScreen';
import EarthquakeSensor from '../../screens/data environment/EarthquakeSensor/EarthquakeSensor';
import IoTDashboardScreen from '../../screens/data environment/IoTDashboard/IoTDashboardScreen';
import FarmManager from '../../screens/data environment/FarmManager/FarmManager';
import FireWaterSensor from '../../screens/data environment/FireWaterSensor/FireWaterSensor';
import OnboardingScreen from '../../screens/Onboarding/OnboardingScreen';
import QRCodeScanner from '../../screens/QRCodeScanner/QRCodeScanner';
// import SensorDashboard from '../../screens/data environment/SensorDashboard/SensorDashboard';
import AccountInfoScreen from '../../screens/SettingScreen/AccountInfoScreen';
import SecurityScreen from '../../screens/SettingScreen/SecurityScreen';
import UpdateProfileScreen from '../../screens/SettingScreen/UpdateProfileScreen';
import SoilPHSensor from '../../screens/data environment/SoilPHSensor/SoilPHSensor';
import SoilParametersScreen from '../../screens/SoilParameters/SoilParametersScreen';
import Started from '../../screens/Started/Started';
import FarmDetail from '../../screens/Farm/FarmDetail/FarmDetail';
import AllFarms from '../../screens/Farm/AllFarms/AllFarms';
import WarehouseManagement from '../../screens/WarehouseManagement/WarehouseManagement';
import Agricultural from '../../screens/Farm/Agricultural/Agricultural';
import SensorDashboard from '../../components/SensorDashboard/SensorDashboard';
import TemplateListScreen from '../../screens/TemplateList/TemplateListScreen';
import CreateRoomScreen from '../../screens/AllRooms/CreateRoomScreen/CreateRoomScreen';
import EditRoomScreen from '../../screens/AllRooms/EditRoom/EditRoomScreen';
import CreateTemplateStep1Screen from '../../screens/CreateTemplate/CreateTemplateStep1Screen';
import CreateTemplateStep2Screen from '../../screens/CreateTemplate/CreateTemplateStep2Screen';
import IconSelectionScreen from '../../screens/IconSelection/IconSelectionScreen';
import IconDisplayScreen from '../../screens/IconDisplay/IconDisplayScreen';

export const routerNoBottomtab = [
  {
    name: 'OnboardingScreen',
    component: OnboardingScreen,
    options: {
      headerShown: false,
    },
  },

  {
    name: 'Login',
    component: LoginScreen,
    options: {
      headerShown: false,
    },
  },
  {
    name: 'Register',
    component: RegisterScreen,
    options: {
      headerShown: false,
    },
  },
  {
    name: 'Admin',
    component: AdminScreen,
  },
  {
    name: 'ForgotPasswordScreen',
    component: ForgotPasswordScreen,
    options: {
      headerShown: false,
    },
  },
  {
    name: 'ResetPasswordScreen',
    component: ResetPasswordScreen,
    options: {
      headerShown: false,
    },
  },
  {
    name: 'AdminRoleManager',
    component: AdminRoleManager,
  },

  {
    name: 'ChangePassword',
    component: ChangePasswordScreen,
  },
  {
    name: 'AllRoomsScreen',
    component: AllRoomsScreen,
    options: {
      headerShown: false,
    },
  },
  {
    name: 'BluetoothApp',
    component: BluetoothApp,
    options: {
      headerShown: false,
    },
  },
  {
    name: 'QRCodeScanner',
    component: QRCodeScanner,
    options: {
      headerShown: false,
    },
  },
  {
    name: 'OtpVerification',
    component: OtpVerificationScreen,
    options: {
      headerShown: false,
    },
  },
  {
    name: 'AccountInfo',
    component: AccountInfoScreen,
    options: {
      headerShown: false,
    },
  },
  {
    name: 'Security',
    component: SecurityScreen,
    options: {
      headerShown: false,
    },
  },
  {
    name: 'UpdateProfile',
    component: UpdateProfileScreen,
    options: {
      headerShown: false,
    },
  },
  {
    name: 'FireWaterSensor',
    component: FireWaterSensor,
    options: {
      headerShown: false,
    },
  },
  {
    name: 'EarthquakeSensor',
    component: EarthquakeSensor,
    options: {
      headerShown: false,
    },
  },
  {
    name: 'SoilPHSensor',
    component: SoilPHSensor,
    options: {
      headerShown: false,
    },
  },
  {
    name: 'FarmManager',
    component: FarmManager,
    options: {
      headerShown: false,
    },
  },
  {
    name: 'SensorDashboard',
    component: SensorDashboard,
    options: {
      headerShown: false,
    },
  },
  {
    name: 'IoTDashboard',
    component: IoTDashboardScreen,
    options: {
      headerShown: false,
    },
  },
  {
    name: 'SoilParameters',
    component: SoilParametersScreen,
    options: {
      headerShown: false,
    },
  },
  {
    name: 'Started',
    component: Started,
    options: {
      headerShown: false,
    },
  },
  {
    name: 'FarmDetail',
    component: FarmDetail,
    options: {
      headerShown: false,
    },
  },
  {
    name: 'AllFarms',
    component: AllFarms,
    options: {
      headerShown: false,
    },
  },
  {
    name: 'WarehouseManagement',
    component: WarehouseManagement,
    options: {
      headerShown: false,
    },
  },
  {
    name: 'Agricultural',
    component: Agricultural,
    options: {
      headerShown: false,
    },
  },
  {
    name: 'TemplateList',
    component: TemplateListScreen,
    options: {
      headerShown: false,
    },
  },
  {
    name: 'CreateTemplate1',
    component: CreateTemplateStep1Screen,
    options: {
      headerShown: false,
    },
  },
  {
    name: 'CreateTemplate2',
    component: CreateTemplateStep2Screen,
    options: {
      headerShown: false,
    },
  },
  {
    name: 'CreateRoom',
    component: CreateRoomScreen,
    options: {
      headerShown: false,
    },
  },
  {
    name: 'EditRoom',
    component: EditRoomScreen,
    options: {
      headerShown: false,
    },
  },
  {
    name: 'IconSelection',
    component: IconSelectionScreen,
    options: {
      headerShown: false,
    },
  },
    {
    name: 'IconDisplay',
    component: IconDisplayScreen,
    options: {
      headerShown: false,
    },
  },

];
