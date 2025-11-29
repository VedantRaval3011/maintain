import { Installation, InstallationQuery, InstallationStore } from '@slack/bolt';
import InstallationModel from '@/models/Installation';
import connectToDatabase from '@/lib/db';

export const installationStore: InstallationStore = {
  storeInstallation: async (installation: Installation) => {
    await connectToDatabase();
    
    // Check if enterprise install
    if (installation.isEnterpriseInstall && installation.enterprise !== undefined) {
      // Handle enterprise installation logic if needed
      // For now, we treat everything as team-based or simple enterprise
    }

    // Upsert installation
    const filter = {
      teamId: installation.team?.id,
      'bot.userId': installation.bot?.userId, // Unique per bot installation
    };

    // If it's a user installation (no bot), we might want to key by user
    if (!installation.bot && installation.user) {
        // Logic for user-only tokens if needed
    }

    // We map the Bolt Installation object to our Mongoose model
    // Note: Our model structure matches Bolt's structure closely
    await InstallationModel.updateOne(
      filter,
      {
        $set: {
          teamId: installation.team?.id,
          enterpriseId: installation.enterprise?.id,
          userId: installation.user.id,
          isEnterpriseInstall: installation.isEnterpriseInstall,
          appId: installation.appId,
          authVersion: installation.authVersion,
          bot: installation.bot ? {
            scopes: installation.bot.scopes,
            token: installation.bot.token,
            userId: installation.bot.userId,
            id: installation.bot.id,
            refreshToken: installation.bot.refreshToken,
            expiresAt: installation.bot.expiresAt,
          } : undefined,
          user: {
            token: installation.user.token,
            scopes: installation.user.scopes,
            id: installation.user.id,
            refreshToken: installation.user.refreshToken,
            expiresAt: installation.user.expiresAt,
          },
          tokenType: installation.tokenType,
          installedAt: new Date(),
        }
      },
      { upsert: true }
    );
  },

  fetchInstallation: async (query: InstallationQuery<boolean>) => {
    await connectToDatabase();
    
    const filter: any = {};
    if (query.enterpriseId) {
        filter.enterpriseId = query.enterpriseId;
    }
    if (query.teamId) {
        filter.teamId = query.teamId;
    }
    
    // If specific user token requested
    if (query.userId) {
        // This logic depends on whether you want the bot token or user token
        // Usually for a bot, we just need the team's bot token
    }

    const installation = await InstallationModel.findOne(filter).sort({ updatedAt: -1 });
    
    if (!installation) {
      throw new Error('Failed fetching installation');
    }

    // Convert Mongoose doc to Bolt Installation object
    // We need to reconstruct the object structure Bolt expects
    return {
        team: { id: installation.teamId },
        enterprise: installation.enterpriseId ? { id: installation.enterpriseId } : undefined,
        user: {
            id: installation.userId,
            token: installation.user?.token,
            scopes: installation.user?.scopes,
            refreshToken: installation.user?.refreshToken,
            expiresAt: installation.user?.expiresAt,
        },
        bot: installation.bot ? {
            token: installation.bot.token,
            scopes: installation.bot.scopes,
            id: installation.bot.id,
            userId: installation.bot.userId,
            refreshToken: installation.bot.refreshToken,
            expiresAt: installation.bot.expiresAt,
        } : undefined,
        appId: installation.appId,
        authVersion: installation.authVersion,
        isEnterpriseInstall: installation.isEnterpriseInstall,
        tokenType: installation.tokenType,
    } as Installation;
  },

  deleteInstallation: async (query: InstallationQuery<boolean>) => {
    await connectToDatabase();
    const filter: any = {};
    if (query.enterpriseId) filter.enterpriseId = query.enterpriseId;
    if (query.teamId) filter.teamId = query.teamId;
    
    await InstallationModel.deleteOne(filter);
  },
};
