
import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mail, User, Linkedin } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

interface StaffMember {
  name: string; avatar: string; title: string; affiliation: string; linkedin: string;
}

interface Props {
  staff: StaffMember[];
  reportForm: { name: string; email: string };
  reportSubmitting: boolean;
  onFormChange: (field: string, val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  navigateHome: () => void;
  isReportDialogOpen: boolean;
  setIsReportDialogOpen: (open: boolean) => void;
  responseId: string | null;
}

const ThankYouStep: React.FC<Props> = ({
  staff, reportForm, reportSubmitting, onFormChange, onSubmit, navigateHome,
  isReportDialogOpen, setIsReportDialogOpen, responseId
}) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!responseId) {
      toast.error("Could not find your survey response ID. Please try refreshing the page.");
      return;
    }
    onSubmit(e);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm p-8 text-center">
      <h2 className="text-3xl font-bold text-[#2A3738] mb-8">🎉 Thank You!</h2>
      <div className="bg-[#FFFAEB] p-6 rounded-lg shadow-md mb-10 border border-[#F1E3C8]">
        <h2 className="text-2xl font-bold text-gray-900 mb-2 text-center">Enjoyed the activity today?</h2>
        <p className="text-md text-gray-700 mb-4 text-center">
          Have your results sent back to you after the conclusion of the Reinvention Summit.
        </p>
        <form 
          onSubmit={handleSubmit}
          className="flex flex-col items-center gap-3 max-w-lg mx-auto"
        >
          <div className="w-full max-w-md">
            <Label htmlFor="report-name" className="sr-only">Full Name</Label>
            <div className="relative">
              <Input
                id="report-name"
                type="text"
                placeholder="Full Name"
                value={reportForm.name}
                onChange={e => onFormChange("name", e.target.value)}
                className="rounded px-3 py-2 border border-gray-300 w-full pl-10"
                disabled={reportSubmitting}
              />
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
          </div>
          
          <div className="w-full max-w-md">
            <Label htmlFor="report-email" className="sr-only">Email</Label>
            <div className="relative">
              <Input
                id="report-email"
                type="email"
                placeholder="Email"
                value={reportForm.email}
                onChange={e => onFormChange("email", e.target.value)}
                className="rounded px-3 py-2 border border-gray-300 w-full pl-10"
                disabled={reportSubmitting}
              />
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
          </div>
          
          {responseId ? (
            <Button
              type="submit"
              disabled={reportSubmitting}
              className="bg-[#D7A705] hover:bg-[#BF9504] text-white w-full max-w-md mt-2"
            >
              {reportSubmitting ? "Submitting..." : "Get My Report"}
            </Button>
          ) : (
            <Button
              type="button"
              disabled={true}
              className="bg-[#D7A705] opacity-50 text-white w-full max-w-md mt-2"
            >
              Error: Response ID Missing
            </Button>
          )}
        </form>
      </div>
      <div className="mt-10 bg-[#FFFAEB] p-8 rounded-lg">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-10">
          {staff.map((person) => (
            <div key={person.name} className="flex flex-col items-center text-center">
              <Avatar className="w-24 h-24 mb-3 shadow-lg">
                <AvatarImage
                  src={person.avatar}
                  alt={person.name}
                  className="object-cover"
                />
                <AvatarFallback>{person.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
              </Avatar>
              <div>
                <h3 className="text-lg font-bold">{person.name}</h3>
                <p className="text-gray-600 text-sm">{person.title}</p>
                <p className="text-gray-500 text-xs">{person.affiliation}</p>
                <div className="flex gap-3 justify-center mt-2">
                  <a
                    href={person.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#0077b5] text-gray-600"
                  >
                    <Linkedin size={20} />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-10">
          <Button
            onClick={navigateHome}
            variant="outline"
            className="border-[#D7A705] text-[#D7A705] hover:bg-[#D7A705]/10"
          >
            Return Home
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ThankYouStep;
