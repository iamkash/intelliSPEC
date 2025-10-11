import type { Meta, StoryObj } from "@storybook/react";

import { ConversationalFlow } from "./conversational-flow";

const meta: Meta<typeof ConversationalFlow> = {
  title: "Experience/Conversational Flow",
  component: ConversationalFlow,
  parameters: {
    layout: "padded",
  },
};

export default meta;

type Story = StoryObj<typeof ConversationalFlow>;

export const Default: Story = {
  render: () => <ConversationalFlow />,
};
