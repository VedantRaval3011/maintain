import { InstallProvider } from '@slack/oauth';
import { installationStore } from './installationStore';

const installProvider = new InstallProvider({
  clientId: process.env.SLACK_CLIENT_ID!,
  clientSecret: process.env.SLACK_CLIENT_SECRET!,
  stateSecret: process.env.SLACK_STATE_SECRET!,
  installationStore: installationStore,
});

export default installProvider;
