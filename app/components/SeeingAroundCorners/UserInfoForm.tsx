
import React from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ArrowRight, User, Briefcase } from "lucide-react";

interface Props {
  userInfo: { name: string; jobTitle: string; company: string };
  onChange: (field: string, value: string) => void;
  onNext: () => void;
}

const UserInfoForm: React.FC<Props> = ({ userInfo, onChange, onNext }) => (
  <div className="text-center">
    <img 
      src="/uploads/0e5a48ed-1e4e-4ae9-a6eb-4b0ad41c1cce.png" 
      alt="Snow Melts from the Edges" 
      className="mx-auto mb-6 w-full max-w-md"
    />
    <h2 className="text-2xl font-bold mb-4 text-[#2A3738]">
      Snow Melts from the Edges
    </h2>
    <p className="text-[#2A3738]/80 mb-6">
      Spotting inflection points before they happen begins at the edges of your organization. 
      Reflect on how you lead through change.
    </p>
    <div className="space-y-4 mb-6">
      <div className="relative">
        <Input 
          placeholder="Full Name" 
          value={userInfo.name}
          onChange={(e) => onChange('name', e.target.value)}
          className="pl-10"
        />
        <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
      </div>
      <div className="relative">
        <Input 
          placeholder="Job Title" 
          value={userInfo.jobTitle}
          onChange={(e) => onChange('jobTitle', e.target.value)}
          className="pl-10"
        />
        <Briefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
      </div>
      <div className="relative">
        <Input 
          placeholder="Company" 
          value={userInfo.company}
          onChange={(e) => onChange('company', e.target.value)}
          className="pl-10"
        />
        <Briefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
      </div>
    </div>
    <Button 
      onClick={onNext}
      className="bg-[#D7A705] hover:bg-[#BF9504] w-full text-white"
    >
      Begin Survey <ArrowRight className="ml-2" />
    </Button>
  </div>
);

export default UserInfoForm;
