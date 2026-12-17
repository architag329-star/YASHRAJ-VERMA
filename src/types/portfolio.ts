export type ThemeMode = 'internship' | 'academic';

export type PageView = 'internship' | 'academic' | 'about' | 'contact';

export type ProjectCategory = 'internship' | 'academic';

export type MiniatureArchetype =
  | 'bedroom_suite'
  | 'rooftop_terrace'
  | 'living_lounge'
  | 'kitchen_dining'
  | 'bathroom_spa'
  | 'home_office'
  | 'design_college'
  | 'passive_housing'
  | 'architag_library'
  | 'residential_villa'
  | 'sbi_alwar'
  | 'novanta_hospital';

export type GalleryCardKind =
  | 'isometric_render'
  | 'floor_plan'
  | 'cross_section'
  | 'material_palette'
  | 'evening_study';

export interface MaterialSwatch {
  name: string;
  spec: string;
  hex: string;
}

export interface ProjectGalleryCard {
  id: GalleryCardKind;
  title: string;
  subtitle: string;
  caption: string;
  imageUrl?: string;
}

export interface ArchitecturalProject {
  id: string;
  number: string;
  title: string;
  wedgeLabel: string;
  category: ProjectCategory;
  classificationLabel: string;
  discipline: string;
  location: string;
  year: string;
  dimensions: string;
  archetype: MiniatureArchetype;
  description: string;
  architecturalApproach: string;
  designObjectives: string[];
  keyFeatures: string[];
  materials: MaterialSwatch[];
  galleryCards: ProjectGalleryCard[];
}

export interface PhilosophyCard {
  id: string;
  title: string;
  principle: string;
  detail: string;
  tintHex: string;
}

export interface EducationItem {
  degree: string;
  institution: string;
  note?: string;
}

export interface DigitalSkillGroup {
  category: string;
  tools: string[];
}

export interface AcademicSemesterItem {
  semester: string;
  title: string;
  location: string;
}

export interface AboutProfile {
  name: string;
  role: string;
  rollNumber: string;
  department: string;
  institution: string;
  dob: string;
  cgpa: string;
  bio: string;
  portraitUrl?: string;
  resumeFileName?: string;
  resumeDataUrl?: string;
  education: EducationItem[];
  digitalSkills: DigitalSkillGroup[];
  interests: string[];
  workExperience: {
    role: string;
    mentorAndFirm: string;
    period: string;
    summary: string;
    projects: string[];
  };
  academicSemesters: AcademicSemesterItem[];
  philosophyCards: PhilosophyCard[];
}

export interface ContactProfile {
  heading: string;
  email: string;
  phone: string;
  location: string;
  linkedinUrl: string;
  behanceUrl: string;
  instagramUrl: string;
}
