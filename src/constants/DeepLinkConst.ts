export const domain: string = 'claudeship.page.link';

export const bundleId: string = 'com.simform.claudeship';

export const scheme: string = 'claudeship://';

export const deepLinkPrefixes = ['claudeship://', `${domain}//`, `https://${domain}`];

export enum DeepLink {
  // claudeship://magic_link&lang=en&tenantId=austin-electrical-qqm76
  MagicLink = 'magic_link',
  // claudeship://forgot_password&lang=en&tenantId=austin-electrical-qqm76
  ForgotPassword = 'forgot_password',
  // claudeship://?toastMessage=<message content>
  ToastMessage = 'toastMessage',
  // claudeship://?signin
  SignIn = 'signin',
  // claudeship://?details
  Details = 'details'
}

/**
 * Regex for deep links
 */
export const DeepLinkRegex = {
  SignIn: /^signin?$/,
  Details: /^(\d*)?details\/?(\d*)?$/
};

export default DeepLink;
