export type ClubMember = {
  id: string;
  groupCode: "MENTOR" | "LEADERSHIP";
  fullName: string;
  title: string;
  initials: string;
  phone: string | null;
  image: string | null;
  imageAlt: string | null;
  achievements: string[];
};

type Exhibit = { name: string; description: string; alt: string };

export type ClubData = {
  showcase: {
    room: Exhibit & { steps: string[]; detailAlt: string };
    loader: Exhibit;
    figures: Exhibit & { subtitle: string; detail: string; formats: string };
  };
  address: string;
  pickupAddress?: string;
  members: ClubMember[];
  images: Record<string, string>;
};
