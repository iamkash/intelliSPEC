import type { Meta, StoryObj } from "@storybook/react";
import React from "react";

import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "./dropdown-menu";
import { Button } from "./button";

const DropdownDemo = () => {
  const [notifications, setNotifications] = React.useState(true);
  const [view, setView] = React.useState("timeline");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">Inspection actions</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56">
        <DropdownMenuLabel>Workspace</DropdownMenuLabel>
        <DropdownMenuItem>
          New inspection
          <DropdownMenuShortcut>⌘N</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem>
          Assign reviewer
          <DropdownMenuShortcut>⌘R</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuCheckboxItem
          checked={notifications}
          onCheckedChange={(checked) => setNotifications(Boolean(checked))}
        >
          Notifications
        </DropdownMenuCheckboxItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Default view</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={view} onValueChange={setView}>
          <DropdownMenuRadioItem value="timeline">
            Timeline
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="map">Facility map</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="tasks">Task board</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

const meta: Meta<typeof DropdownDemo> = {
  title: "Components/DropdownMenu",
  component: DropdownDemo,
};

export default meta;

type Story = StoryObj<typeof DropdownDemo>;

export const Default: Story = {};
