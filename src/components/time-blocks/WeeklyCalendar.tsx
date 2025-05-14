"use client";

import { addDays, startOfDay, subDays } from "date-fns";
import { List, Settings, Table } from "lucide-react";
import { useState } from "react";

import { Button } from "~/components/ui/button";
import { type RouterOutputs } from "~/trpc/react";

import { CalendarContent } from "./CalendarContent";
import { ListTimeBlocksDialog } from "./ListTimeBlocksDialog";
import { MetadataSummaryDialog } from "./MetadataSummaryDialog";
import { TimeBlockDialog } from "./TimeBlockDialog";
import { TimePositionProvider } from "./TimePositionContext";

import { DateInput } from "../ui/date-input";
import { Input } from "../ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";

import type { TimeBlock as PrismaTimeBlock } from "@prisma/client";

type WeeklyCalendarProps = {
  defaultStartHour?: number;
  defaultEndHour?: number;
  defaultNumberOfDays?: number;
  defaultHeight?: number;
};

type TimeBlockTask =
  RouterOutputs["timeBlock"]["getWeeklyBlocks"][number]["taskAssignments"][number];

export type TimeBlock = PrismaTimeBlock & {
  taskAssignments: TimeBlockTask[];
};

export type TimeBlockWithPosition = TimeBlock & {
  index?: number;
  totalOverlaps?: number;
  isClipped?: boolean;
};

export type DayMetadataItem = {
  id: string;
  date: Date;
  key: string;
  value: string;
  created_at: Date;
  updated_at: Date;
  workspaceId: string;
};

// Define props for CalendarContent
export type CalendarContentProps = {
  startHour: number;
  endHour: number;
  snapMinutes: number;
  numberOfDays: number;
  weekStart: Date;
  blockHeight: number;
  topOffset: number;
  // Add setters needed for before/after click handlers (or use a store)
  setStartHour: (hour: number) => void;
  setEndHour: (hour: number) => void;
  // Add dialog state setters
  setIsListDialogOpen: (isOpen: boolean) => void;
  setIsMetadataSummaryOpen: (isOpen: boolean) => void;
  setTopOffset: (topOffset: number) => void;
};

// --- Main WeeklyCalendar Component ---
export function WeeklyCalendar({
  defaultStartHour = 6,
  defaultEndHour = 20,
  defaultNumberOfDays = 7,
  defaultHeight = 64,
}: WeeklyCalendarProps) {
  // --- State Definitions ---
  const [startHour, setStartHour] = useState(defaultStartHour);
  const [endHour, setEndHour] = useState(defaultEndHour);
  const [numberOfDays, setNumberOfDays] = useState(defaultNumberOfDays);
  const [snapMinutes, setSnapMinutes] = useState(15);
  const [blockHeight, setBlockHeight] = useState(defaultHeight);
  const [selectedDate, setSelectedDate] = useState<Date>(
    startOfDay(new Date()),
  );
  const weekStart = selectedDate;
  const [isListDialogOpen, setIsListDialogOpen] = useState(false);
  const [isMetadataSummaryOpen, setIsMetadataSummaryOpen] = useState(false);
  // --- End State Definitions ---

  // State for the height of the sticky day header
  const [topOffset, setTopOffset] = useState(0);

  // --- Handlers for Header Controls ---
  const handlePreviousWeek = () => {
    setSelectedDate((prev) => subDays(prev, numberOfDays));
  };
  const handleNextWeek = () => {
    setSelectedDate((prev) => addDays(prev, numberOfDays));
  };
  const handleDateChange = (date: Date | undefined) => {
    if (date) {
      setSelectedDate(startOfDay(date));
    }
  };
  // --- End Handlers ---

  return (
    <TimePositionProvider
      startHour={startHour}
      endHour={endHour}
      snapMinutes={snapMinutes}
      numberOfDays={numberOfDays}
      weekStart={weekStart}
      blockHeight={blockHeight}
      topOffset={topOffset}
    >
      <div className="flex h-full flex-col">
        {/* Header Section */}
        <div className="mb-4 flex items-center justify-between border-b pb-4">
          {/* Date Navigation */}
          <div className="flex items-center space-x-4">
            <Button variant="outline" onClick={handlePreviousWeek}>
              Previous
            </Button>
            <DateInput
              value={selectedDate}
              onChange={handleDateChange}
              className="text-lg"
            />
            <Button variant="outline" onClick={handleNextWeek}>
              Next
            </Button>
          </div>
          {/* Controls: List, Summary, Settings */}
          <div className="flex items-center space-x-2">
            {/* Add List Button Back */}
            <Button
              variant="outline"
              onClick={() => setIsListDialogOpen(true)}
              title="List View"
            >
              <List className="h-4 w-4" />
              <span className="ml-2">List View</span>
            </Button>
            {/* Add Summary Button Back */}
            <Button
              variant="outline"
              onClick={() => setIsMetadataSummaryOpen(true)}
              title="Metadata Summary"
            >
              <Table className="h-4 w-4" />
              <span className="ml-2">Summary</span>
            </Button>
            {/* Settings Popover */}
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="icon" title="Settings">
                  <Settings className="h-4 w-4" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80">
                {/* Settings Form (unchanged) */}
                <div className="grid gap-4">
                  <div className="space-y-2">
                    <h4 className="font-medium leading-none">Settings</h4>
                    <p className="text-sm text-muted-foreground">
                      Adjust calendar view settings.
                    </p>
                  </div>
                  <div className="grid gap-2">
                    <div className="grid grid-cols-3 items-center gap-4">
                      <label htmlFor="startHour">Start Hour</label>
                      <Input
                        id="startHour"
                        type="number"
                        defaultValue={startHour}
                        onChange={(e) =>
                          setStartHour(parseInt(e.target.value, 10))
                        }
                        className="col-span-2 h-8"
                        min={0}
                        max={endHour - 1}
                      />
                    </div>
                    <div className="grid grid-cols-3 items-center gap-4">
                      <label htmlFor="endHour">End Hour</label>
                      <Input
                        id="endHour"
                        type="number"
                        defaultValue={endHour}
                        onChange={(e) =>
                          setEndHour(parseInt(e.target.value, 10))
                        }
                        className="col-span-2 h-8"
                        min={startHour + 1}
                        max={24}
                      />
                    </div>
                    <div className="grid grid-cols-3 items-center gap-4">
                      <label htmlFor="numberOfDays">Number of Days</label>
                      <Input
                        id="numberOfDays"
                        type="number"
                        defaultValue={numberOfDays}
                        onChange={(e) =>
                          setNumberOfDays(parseInt(e.target.value, 10))
                        }
                        className="col-span-2 h-8"
                        min={1}
                        max={7}
                      />
                    </div>
                    <div className="grid grid-cols-3 items-center gap-4">
                      <label htmlFor="snapMinutes">Snap Interval (min)</label>
                      <Input
                        id="snapMinutes"
                        type="number"
                        defaultValue={snapMinutes}
                        onChange={(e) =>
                          setSnapMinutes(parseInt(e.target.value, 10))
                        }
                        className="col-span-2 h-8"
                        step={5}
                        min={5}
                        max={60}
                      />
                    </div>
                    <div className="grid grid-cols-3 items-center gap-4">
                      <label htmlFor="blockHeight">Block Height (px)</label>
                      <Input
                        id="blockHeight"
                        type="number"
                        defaultValue={blockHeight}
                        onChange={(e) =>
                          setBlockHeight(parseInt(e.target.value, 10))
                        }
                        className="col-span-2 h-8"
                        min={20}
                        max={120}
                      />
                    </div>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </div>

        {/* Render Calendar Content Component */}
        <CalendarContent
          startHour={startHour}
          endHour={endHour}
          snapMinutes={snapMinutes}
          numberOfDays={numberOfDays}
          weekStart={weekStart}
          blockHeight={blockHeight}
          topOffset={topOffset}
          setStartHour={setStartHour}
          setEndHour={setEndHour}
          setIsListDialogOpen={setIsListDialogOpen}
          setIsMetadataSummaryOpen={setIsMetadataSummaryOpen}
          setTopOffset={setTopOffset}
        />

        {/* Dialogs */}
        <TimeBlockDialog />
        <ListTimeBlocksDialog
          isOpen={isListDialogOpen}
          onClose={() => setIsListDialogOpen(false)}
          weekStart={weekStart}
          numberOfDays={numberOfDays}
        />
        <MetadataSummaryDialog
          isOpen={isMetadataSummaryOpen}
          onClose={() => setIsMetadataSummaryOpen(false)}
          weekStart={weekStart}
        />
      </div>
    </TimePositionProvider>
  );
}
