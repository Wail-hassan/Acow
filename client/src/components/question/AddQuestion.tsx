import {useDispatch} from "react-redux";
import {AppDispatch} from "@/logic/store/store.ts";
import {ChangeEvent, FormEvent, useState} from "react";
import {addQuestion, AddQuestionPayload} from "@/logic/store/eventsSlice.ts";
import {Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger} from "@/components/ui/dialog.tsx";
import {Button} from "@/components/ui/button.tsx";
import {Plus} from "lucide-react";
import {Label} from "@/components/ui/label.tsx";
import {Input} from "@/components/ui/input.tsx";
import {Textarea} from "@/components/ui/textarea.tsx";
import {Checkbox} from "@/components/ui/checkbox.tsx";

//todo: retrieve logged user username + rm author
interface QuestionFormData {
  author: string;
  content: string;
  isAnonymous: boolean;
}

interface QuestionFormErrors {
  author?: string;
  content?: string;
  isAnonymous?: string;
}

const AddQuestionForm = ({eventId}: {eventId: string}) => {
  const dispatch = useDispatch<AppDispatch>()
  const [formData, setFormData] = useState<QuestionFormData>({
    author: '',
    content: '',
    isAnonymous: false,
  });

  const [errors, setErrors] = useState<QuestionFormErrors>({});

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const {name, value} = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    if (errors[name as keyof QuestionFormErrors]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: QuestionFormErrors = {};

    if (!formData.author.trim()) {
      newErrors.author = 'QuestionPage author is required';
    }
    if (!formData.content.trim()) {
      newErrors.content = 'QuestionPage content is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validateForm()) return;

    const question: AddQuestionPayload = {
      eventId: eventId,
      author: formData.author,
      content: formData.content,
      isAnonymous: formData.isAnonymous
    };
    dispatch(addQuestion(question));
    setOpen(false);
  };

  const [open, setOpen] = useState(false);

  const handleCancel = () => {
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTitle/>
      <DialogDescription/>
      <DialogTrigger asChild>
        <Button
          className="fixed bottom-8 right-8 w-16 h-16 rounded-full shadow-lg hover:shadow-xl transition-all"
          size="lg"
        >
          <Plus className="w-8 h-8"/>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[450px]">
        <DialogTitle>Ask A Question</DialogTitle>
        <form onSubmit={handleSubmit}>
          <div className="space-y-2 mb-3">
            <Label htmlFor="author">Author</Label>
            <Input
              id="author"
              name="author"
              value={formData.author}
              onChange={handleChange}
              placeholder="Enter your name"
              className={errors.author ? 'border-red-500' : ''}
            />
            {errors.author && <p className="text-sm text-red-500">{errors.author}</p>}
          </div>

          <div className="space-y-2 mb-3">
            <Label htmlFor="content">Question</Label>
            <Textarea
              id="content"
              name="content"
              value={formData.content}
              onChange={handleChange}
              placeholder="Enter your question"
              className={errors.content ? 'border-red-500' : ''}
              rows={4}
            />
            {errors.content && <p className="text-sm text-red-500">{errors.content}</p>}
          </div>

          <div className="space-y-2">
            <Checkbox
              id="isAnonymous"
              name="isAnonymous"
              checked={formData.isAnonymous}
              onCheckedChange={(checked) => {
                const isChecked: boolean = checked.valueOf() === true;
                setFormData(prev => ({
                  ...prev,
                  ["isAnonymous"]: isChecked
                }));
              }}
            />
            <Label htmlFor="isAnonymous" className="ml-3">
              Ask your question anonymously
            </Label>
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={handleCancel}>
              Cancel
            </Button>
            <Button type="submit">
              Ask Question
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
);
};

export default AddQuestionForm;