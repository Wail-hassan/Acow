import React, {useState, ChangeEvent, FormEvent, useEffect} from 'react';
import { Button } from '@/components/ui/button.tsx';
import { Input } from '@/components/ui/input.tsx';
import { Textarea } from '@/components/ui/textarea.tsx';
import { Label } from '@/components/ui/label.tsx';
import {Edit, Plus} from 'lucide-react';
import {Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger} from "@/components/ui/dialog.tsx";
import {DateTimePicker24h} from "@/components/ui/date-time-picker.tsx";
import {useDispatch} from "react-redux";
import {AppDispatch} from "@/logic/store/store.ts";
import {addEvent, AddEventPayload, updateEvent} from "@/logic/store/eventsSlice.ts";
import {EventData} from "@/logic/event.ts";

interface EventFormData {
  name: string;
  description: string;
  creator: string;
}

interface EventFormErrors {
  name?: string;
  description?: string;
  creator?: string;
  startDate?: string;
}

interface ModifyEventProp {
  existingEvent?: EventData;
}

// can either be used to create a new event or modify an existing one
const ModifyEvent: React.FC<ModifyEventProp> = ({existingEvent}) => {
  const dispatch = useDispatch<AppDispatch>()
  const [date, setDate] = useState<Date | undefined>(existingEvent ? new Date(existingEvent.startDate) : undefined);
  const [submitDisabled, setSubmitDisabled] = useState<boolean>(false);
  const [formData, setFormData] = useState<EventFormData>(
    existingEvent ?
      {
        name: existingEvent.name,
        description: existingEvent.description,
        creator: existingEvent.creator,
      } :
      {
        name: '',
        description: '',
        creator: ''
      }
    );

  useEffect(() => {
    if (existingEvent) {
      setSubmitDisabled(
        formData.name === existingEvent.name
        && formData.description === existingEvent.description
        && formData.creator === existingEvent.creator
        && date?.toString() === existingEvent.startDate
      );
    }
  }, [existingEvent, formData, date])

  const [errors, setErrors] = useState<EventFormErrors>({});
  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    if (errors[name as keyof EventFormErrors]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: EventFormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Event name is required';
    }
    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }
    if (!formData.creator.trim()) {
      newErrors.creator = 'Creator is required';
    }
    if (!date) {
      newErrors.startDate = 'Start date and time are required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validateForm() || !date) return;

    const event: AddEventPayload = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      creator: formData.creator.trim(),
      startDate: date.toString(),
    };

    if (existingEvent) {
      dispatch(updateEvent({...event, eventId: existingEvent.id}))
    } else {
      dispatch(addEvent(event));
    }
    setOpen(false);
  };

  const [open, setOpen] = useState(false);

  const handleCancel = () => {
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogDescription/>
      <DialogTrigger asChild>
        {
          existingEvent ?
            <Button
              variant="outline"
              size="sm"
              className="text-blue-500 hover:text-white hover:bg-blue-500 hover:border-blue-500"
            >
              <Edit className="w-4 h-4" />
            </Button>
            :
            <Button
              className="fixed bottom-8 right-8 w-16 h-16 rounded-full shadow-lg hover:shadow-xl transition-all"
              size="lg"
            >
              <Plus className="w-8 h-8" />
            </Button>
        }
      </DialogTrigger>
      <DialogContent className="sm:max-w-[450px]">
        <DialogTitle>{existingEvent ? "Modify Event" : "Create New Event"}</DialogTitle>
        <form onSubmit={handleSubmit}>
          <div className="space-y-2 mb-3">
            <Label htmlFor="name">Event Name</Label>
            <Input
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter event name"
              className={errors.name ? 'border-red-500' : ''}
            />
            {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
          </div>

          <div className="space-y-2 mb-3">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter event description"
              className={errors.description ? 'border-red-500' : ''}
              rows={4}
            />
            {errors.description && <p className="text-sm text-red-500">{errors.description}</p>}
          </div>

          <div className="space-y-2 mb-3">
            <Label htmlFor="creator">Creator</Label>
            <Input
              id="creator"
              name="creator"
              value={formData.creator}
              onChange={handleChange}
              placeholder="Enter creator name"
              className={errors.creator ? 'border-red-500' : ''}
            />
            {errors.creator && <p className="text-sm text-red-500">{errors.creator}</p>}
          </div>

          <div className="space-y-2 mb-3">
            <Label htmlFor="startDate">Starting Date and Time</Label>
            <DateTimePicker24h date={date} setDate={setDate} redBorder={!!errors.startDate} />
            {errors.startDate && <p className="text-sm text-red-500">{errors.startDate}</p>}
          </div>

          <div className="flex justify-end space-x-2 pt-4">
              <Button type="button" variant="outline" onClick={handleCancel}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitDisabled}>
                {existingEvent ?  "Modify Event" : "Create Event"}
              </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ModifyEvent;