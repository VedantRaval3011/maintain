import { Block, KnownBlock } from '@slack/types';

interface WizardState {
  categoryId?: string;
  subCategoryId?: string;
  priority?: 'LOW' | 'MEDIUM' | 'HIGH';
  locationId?: string;
  agencyId?: string;
  description?: string;
  // Add more as needed
}

export function getWizardBlocks(state: WizardState, categories: any[], locations: any[], agencies: any[]): (Block | KnownBlock)[] {
  const blocks: (Block | KnownBlock)[] = [
    {
      type: 'header',
      text: {
        type: 'plain_text',
        text: '🛠 Ticket Wizard',
        emoji: true,
      },
    },
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: '📝 *Creating your ticket...*\nPlease select the following details:',
      },
    },
    {
      type: 'divider',
    },
  ];

  // Category Select
  blocks.push({
    type: 'section',
    text: {
      type: 'mrkdwn',
      text: '📂 *Category*',
    },
    accessory: {
      type: 'static_select',
      placeholder: {
        type: 'plain_text',
        text: 'Select a category',
        emoji: true,
      },
      options: categories.map((c) => ({
        text: {
          type: 'plain_text',
          text: c.displayName || c.name,
          emoji: true,
        },
        value: c._id.toString(),
      })),
      initial_option: state.categoryId
        ? {
            text: {
              type: 'plain_text',
              text: categories.find((c) => c._id.toString() === state.categoryId)?.displayName || 'Selected',
              emoji: true,
            },
            value: state.categoryId,
          }
        : undefined,
      action_id: 'select_category',
    },
  });

  // Priority Buttons
  blocks.push({
    type: 'section',
    text: {
      type: 'mrkdwn',
      text: '⚡ *Priority*',
    },
  });
  
  blocks.push({
    type: 'actions',
    elements: [
      {
        type: 'button',
        text: {
          type: 'plain_text',
          text: 'Low',
          emoji: true,
        },
        value: 'LOW',
        style: state.priority === 'LOW' ? 'primary' : undefined,
        action_id: 'priority_low',
      },
      {
        type: 'button',
        text: {
          type: 'plain_text',
          text: 'Medium',
          emoji: true,
        },
        value: 'MEDIUM',
        style: state.priority === 'MEDIUM' ? 'primary' : undefined,
        action_id: 'priority_medium',
      },
      {
        type: 'button',
        text: {
          type: 'plain_text',
          text: 'High 🔴',
          emoji: true,
        },
        value: 'HIGH',
        style: state.priority === 'HIGH' ? 'danger' : undefined,
        action_id: 'priority_high',
      },
    ],
  });

  // Location Select
  blocks.push({
    type: 'section',
    text: {
      type: 'mrkdwn',
      text: '📍 *Location*',
    },
    accessory: {
      type: 'static_select',
      placeholder: {
        type: 'plain_text',
        text: 'Select location',
        emoji: true,
      },
      options: locations.map((l) => ({
        text: {
          type: 'plain_text',
          text: l.name,
          emoji: true,
        },
        value: l._id.toString(),
      })),
       initial_option: state.locationId
        ? {
            text: {
              type: 'plain_text',
              text: locations.find((l) => l._id.toString() === state.locationId)?.name || 'Selected',
              emoji: true,
            },
            value: state.locationId,
          }
        : undefined,
      action_id: 'select_location',
    },
  });

  // Agency Toggle (if needed, for now just a select or button)
  // Let's use a static select for Agency
  if (agencies.length > 0) {
      blocks.push({
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: '🧾 *Agency*',
        },
        accessory: {
          type: 'static_select',
          placeholder: {
            type: 'plain_text',
            text: 'Select agency',
            emoji: true,
          },
          options: agencies.map((a) => ({
            text: {
              type: 'plain_text',
              text: a.name,
              emoji: true,
            },
            value: a._id.toString(),
          })),
           initial_option: state.agencyId
            ? {
                text: {
                  type: 'plain_text',
                  text: agencies.find((a) => a._id.toString() === state.agencyId)?.name || 'Selected',
                  emoji: true,
                },
                value: state.agencyId,
              }
            : undefined,
          action_id: 'select_agency',
        },
      });
  }

  // Submit Button
  blocks.push({
    type: 'divider',
  });
  
  const isReady = state.categoryId && state.priority && state.locationId; // Simple validation
  
  blocks.push({
    type: 'actions',
    elements: [
      {
        type: 'button',
        text: {
          type: 'plain_text',
          text: 'Submit Ticket',
          emoji: true,
        },
        style: 'primary',
        value: 'submit_ticket',
        action_id: 'submit_ticket',
        // Slack buttons don't have a 'disabled' prop in blocks, 
        // we usually just don't show it or show an error on click if not ready.
        // Or we can use the 'confirm' object.
      },
      {
          type: 'button',
          text: {
              type: 'plain_text',
              text: 'Cancel',
              emoji: true,
          },
          style: 'danger',
          value: 'cancel_ticket',
          action_id: 'cancel_ticket',
      }
    ],
  });

  return blocks;
}
