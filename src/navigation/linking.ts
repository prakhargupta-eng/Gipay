import { LinkingOptions } from '@react-navigation/native';

const linking: LinkingOptions<any> = {
  // Use standard URL prefixes. The app will handle web routes natively.
  prefixes: ['http://localhost:8081', 'https://gigpay.app', 'gigpay://'],
  config: {
    initialRouteName: 'Intro',
    screens: {
      // Unauthenticated Flows
      Intro: 'intro',
      FlowSelection: 'get-started',
      
      ClientAuth: {
        path: 'client-auth',
        screens: {
          login: 'login',
          signUp: 'signup',
          forgotPassword: 'forgot-password',
        },
      },
      ContractorAuth: {
        path: 'contractor-auth',
        screens: {
          ContractorLogin: 'login',
          ContractorSignup: 'signup',
          ForgotPassword: 'forgot-password',
        },
      },

      // Authenticated Flows - Client
      ClientApp: {
        path: 'client',
        screens: {
          ClientTabBar: 'home',
          CreateJob: 'create-job',
          LocationSearch: 'location-search',
          JobPreview: 'job-preview',
          JobDetails: 'job/:jobId',
          PaymentMethod: 'payment-method',
          AddCard: 'add-card',
          Notifications: 'notifications',
          TransactionHistory: 'transaction-history',
        },
      },

      // Authenticated Flows - Contractor
      ContractorApp: {
        path: 'contractor',
        screens: {
          ContractorTabBar: 'home',
          Notifications: 'notifications',
          JobDetails: 'job/:jobId',
        }
      },

      // Common fallback screens
      Information: 'info',
      NotFound: '*',
    },
  },
};

export default linking;
