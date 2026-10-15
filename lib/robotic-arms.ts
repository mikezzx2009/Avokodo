export type RobotRender = {
  src: string;
  alt: string;
  caption: string;
};

export type RobotVideo = {
  src: string;
  poster: string;
  title: string;
  description: string;
  duration: string;
};

export type RobotProject = {
  slug: string;
  title: string;
  kind: "Robot arm" | "End effector";
  eyebrow: string;
  summary: string;
  description: string;
  overview: string[];
  features: string[];
  customisation: string[];
  credit: string;
  renders: RobotRender[];
  videos: RobotVideo[];
  cover: string;
};

export const ROBOT_PROJECTS: RobotProject[] = [
  {
    slug: "silver-robot-arm",
    title: "Silver Robot Arm",
    kind: "Robot arm",
    eyebrow: "Assembly / Form / Motion",
    summary:
      "A silver robot-arm concept, from complete assembly to wrist and gripper detail.",
    description:
      "A study of an articulated robot-arm assembly in a restrained silver finish. Overall views, an extended pose and a focused wrist study communicate the mechanical layout, while a 30-second digital motion showcase brings the supplied CAD assembly into view.",
    overview: [
      "Complete arm, base, wrist and gripper shown from the supplied assembly.",
      "Three studio renders and a 30-second motion showcase.",
      "Digital concept presentation for discussing a custom arm's form and layout.",
    ],
    features: [
      "Articulated arm layout with a compact base.",
      "Focused views of the wrist and gripper interface.",
      "Silver surface treatment with contrasting mechanical details.",
    ],
    customisation: [
      "Arm layout and mounting interfaces developed around your application.",
      "End-effector geometry, surface finishes and presentation options.",
      "Physical hardware and delivery are quoted separately after scope review.",
    ],
    credit:
      "Digital presentation and visualisation based on supplied CAD. Materials, lighting and motion presentation by Avokodo.",
    cover: "/robotic-arms/silver-robot-arm/render/01.webp",
    renders: [
      {
        src: "/robotic-arms/silver-robot-arm/render/01.webp",
        alt: "Complete silver robot-arm CAD concept in a studio render",
        caption: "Complete assembly in a silver finish.",
      },
      {
        src: "/robotic-arms/silver-robot-arm/render/02.webp",
        alt: "Close view of the silver robot arm's wrist and gripper",
        caption: "Wrist, gripper and tool-interface detail.",
      },
      {
        src: "/robotic-arms/silver-robot-arm/render/03.webp",
        alt: "Silver robot-arm concept shown in an extended pose",
        caption: "Extended pose and assembly layout.",
      },
    ],
    videos: [
      {
        src: "/robotic-arms/silver-robot-arm/motion.mp4",
        poster: "/robotic-arms/silver-robot-arm/render/01.webp",
        title: "Assembly in motion",
        description: "A digital motion showcase of the supplied silver robot-arm assembly.",
        duration: "0:30",
      },
    ],
  },
  {
    slug: "servo-linkage-robot-arm",
    title: "Servo Linkage Robot Arm",
    kind: "Robot arm",
    eyebrow: "Servo / Linkage / Mechanism",
    summary:
      "A servo-driven arm with parallel links, exposed gears and a red structural finish.",
    description:
      "A mechanical presentation of a servo-driven robot-arm concept. Red structural members, black motors and metal hardware make the parallel-link arrangement legible. The motion study explores base rotation and shoulder/linkage movement, with the gripper held open.",
    overview: [
      "Supplied CAD assembly presented with 125 visible component instances.",
      "Three mechanism-focused renders and a 20-second motion study.",
      "SolidWorks motion setup and native KeyShot studio rendering.",
    ],
    features: [
      "Parallel-link structure and exposed geared details.",
      "Contrasting structural, motor and fastener appearances.",
      "Base and shoulder/linkage motion shown with a fixed open gripper.",
    ],
    customisation: [
      "Linkage layouts and base interfaces developed for the project brief.",
      "Custom gripper integration, colours and finish concepts.",
      "Physical hardware and delivery are quoted separately after scope review.",
    ],
    credit:
      "Motion setup, materials, lighting and KeyShot visualisation based on supplied CAD.",
    cover: "/robotic-arms/servo-linkage-robot-arm/render/01.webp",
    renders: [
      {
        src: "/robotic-arms/servo-linkage-robot-arm/render/01.webp",
        alt: "Servo-driven robot-arm concept with red structure and black motors",
        caption: "Complete servo-driven assembly.",
      },
      {
        src: "/robotic-arms/servo-linkage-robot-arm/render/02.webp",
        alt: "Parallel links, gears and base of the servo robot-arm concept",
        caption: "Parallel-link mechanism, gears and base.",
      },
      {
        src: "/robotic-arms/servo-linkage-robot-arm/render/03.webp",
        alt: "Front view of the servo linkage robot arm with its gripper open",
        caption: "Front pose with the gripper held open.",
      },
    ],
    videos: [
      {
        src: "/robotic-arms/servo-linkage-robot-arm/motion.mp4",
        poster: "/robotic-arms/servo-linkage-robot-arm/render/01.webp",
        title: "Linkage motion study",
        description:
          "A 20-second visualisation of base rotation and shoulder/linkage movement with the gripper held open.",
        duration: "0:20",
      },
    ],
  },
  {
    slug: "3d-printed-robot-arm",
    title: "3D-Printed Robot Arm Concept",
    kind: "Robot arm",
    eyebrow: "Linkage / Gripper / Integration",
    summary:
      "A CGPdesign arm concept with coordinated linkage and gripper motion, plus controller details.",
    description:
      "A visual study of a supplied CGPdesign robot-arm assembly. The presentation follows the base, linkage and gripper through a digital motion sequence and brings the controller geometry into the gallery. Original model markings remain part of the assembly.",
    overview: [
      "Supplied CGPdesign CAD assembly with 159 visible component instances.",
      "Four studio renders cover the arm, mechanism, alternate pose and controller.",
      "A 20-second sequence shows base rotation, linkage movement and gripper opening.",
    ],
    features: [
      "Linked arm structure and paired gripping surfaces.",
      "Controller and electronics geometry shown alongside the arm.",
      "Distinct structural, motor, controller and fastener appearances.",
    ],
    customisation: [
      "Custom arm concepts, end-effectors and integration layouts.",
      "Material, colour and fabrication options reviewed for each brief.",
      "Physical hardware and delivery are quoted separately after scope review.",
    ],
    credit:
      "Visualisation and motion setup based on supplied CGPdesign CAD. Original model credit and markings are retained.",
    cover: "/robotic-arms/3d-printed-robot-arm/render/01.webp",
    renders: [
      {
        src: "/robotic-arms/3d-printed-robot-arm/render/01.webp",
        alt: "CGPdesign robot-arm concept shown as a complete digital assembly",
        caption: "CGPdesign concept; original model credit retained.",
      },
      {
        src: "/robotic-arms/3d-printed-robot-arm/render/02.webp",
        alt: "Linkage and gripper detail of the supplied CGPdesign robot-arm assembly",
        caption: "Linked mechanism and gripper detail.",
      },
      {
        src: "/robotic-arms/3d-printed-robot-arm/render/03.webp",
        alt: "Alternate pose of the supplied CGPdesign robot-arm concept",
        caption: "Alternate pose and component layout.",
      },
      {
        src: "/robotic-arms/3d-printed-robot-arm/render/04.webp",
        alt: "Controller and electronics geometry included in the CGPdesign CAD assembly",
        caption: "Controller geometry from the supplied assembly.",
      },
    ],
    videos: [
      {
        src: "/robotic-arms/3d-printed-robot-arm/motion.mp4",
        poster: "/robotic-arms/3d-printed-robot-arm/render/01.webp",
        title: "Arm and gripper motion",
        description:
          "A 20-second digital study of base, linkage and gripper movement from supplied CGPdesign CAD.",
        duration: "0:20",
      },
    ],
  },
  {
    slug: "4dof-robot-arm",
    title: "4DOF Robot Arm",
    kind: "Robot arm",
    eyebrow: "Compact / Geared / Finish Study",
    summary:
      "A compact arm concept exploring blue, silver and graphite finishes around a geared gripper.",
    description:
      "A compact robot-arm assembly with a round base, paired arm plates and a geared gripper. Three digital metal-finish concepts explore the same geometry while preserving the blue servo housings. An exposed-gear detail and motion sequence provide a closer view of the layout.",
    overview: [
      "Supplied 4DOF CAD assembly with 34 visible component instances.",
      "Blue/silver, silver aluminium and graphite appearance concepts.",
      "Four renders and a 20-second digital motion showcase.",
    ],
    features: [
      "Circular base and paired arm-plate structure.",
      "Geared gripper shown with its upper cover hidden in the detail view.",
      "Digital metal finishes contrasted with blue plastic servo housings.",
    ],
    customisation: [
      "Arm proportions and mounting interfaces developed to the application brief.",
      "Gripper geometry, metal finishes and colour concepts.",
      "Physical hardware and delivery are quoted separately after scope review.",
    ],
    credit:
      "Motion and visualisation based on supplied CAD. Finishes are digital appearance concepts; the gripper detail uses component visibility to reveal the modelled gears.",
    cover: "/robotic-arms/4dof-robot-arm/render/01.webp",
    renders: [
      {
        src: "/robotic-arms/4dof-robot-arm/render/01.webp",
        alt: "Complete 4DOF robot-arm concept in a blue and silver digital metal finish",
        caption: "Blue and silver appearance concept.",
      },
      {
        src: "/robotic-arms/4dof-robot-arm/render/02.webp",
        alt: "4DOF robot-arm concept in a silver aluminium appearance",
        caption: "Silver aluminium appearance concept.",
      },
      {
        src: "/robotic-arms/4dof-robot-arm/render/03.webp",
        alt: "4DOF robot-arm concept in a graphite metal appearance",
        caption: "Graphite appearance concept.",
      },
      {
        src: "/robotic-arms/4dof-robot-arm/render/04.webp",
        alt: "4DOF gripper gears exposed by hiding the upper cover in the CAD view",
        caption: "Upper cover hidden to expose the modelled gears.",
      },
    ],
    videos: [
      {
        src: "/robotic-arms/4dof-robot-arm/motion.mp4",
        poster: "/robotic-arms/4dof-robot-arm/render/01.webp",
        title: "Compact arm in motion",
        description:
          "A 20-second kinematic visualisation in the blue and silver appearance concept.",
        duration: "0:20",
      },
    ],
  },
  {
    slug: "dual-arm-robot-assembly",
    title: "Dual-Arm Robot Assembly",
    kind: "Robot arm",
    eyebrow: "Configurations / Modules / Motion",
    summary:
      "Tall and low-profile arm configurations, with wrist motion and an exploded assembly sequence.",
    description:
      "Two robot-arm configurations share a single supplied CAD assembly. Blue and silver studio renders compare the tall and low-profile bases and reveal the wrist interfaces. A motion sequence explores base and wrist movement; a separate exploded sequence reveals the tall arm's functional modules.",
    overview: [
      "Both source configurations retained across 223 visible component instances.",
      "Four studio renders of the complete assembly and wrist details.",
      "A 20-second motion study and a 12-second exploded/reassembly sequence.",
    ],
    features: [
      "Tall and low-profile base configurations shown together.",
      "Blue structural finishes, satin metal details and black servo housings.",
      "Functional-module breakdown of the tall arm with the second arm assembled for context.",
    ],
    customisation: [
      "Base layouts and mounting interfaces for different workspaces.",
      "Wrist interfaces, end-effector integration and finish concepts.",
      "Physical hardware and delivery are quoted separately after scope review.",
    ],
    credit:
      "Motion and KeyShot visualisation based on supplied Assieme_2_robot CAD, including an illustrative breakdown into functional modules.",
    cover: "/robotic-arms/dual-arm-robot-assembly/render/01.webp",
    renders: [
      {
        src: "/robotic-arms/dual-arm-robot-assembly/render/01.webp",
        alt: "Tall and low-profile robot-arm CAD configurations in blue and silver finishes",
        caption: "Two configurations from one supplied CAD assembly.",
      },
      {
        src: "/robotic-arms/dual-arm-robot-assembly/render/02.webp",
        alt: "Alternate studio view comparing the two robot-arm base configurations",
        caption: "Base configurations and mechanical layout.",
      },
      {
        src: "/robotic-arms/dual-arm-robot-assembly/render/03.webp",
        alt: "Three-quarter studio render of the supplied dual-arm robot assembly",
        caption: "Three-quarter view of both arm assemblies.",
      },
      {
        src: "/robotic-arms/dual-arm-robot-assembly/render/04.webp",
        alt: "Wrist, servo and tool-interface detail from the dual-arm robot CAD assembly",
        caption: "Wrist, servo and tool-interface detail.",
      },
    ],
    videos: [
      {
        src: "/robotic-arms/dual-arm-robot-assembly/motion.mp4",
        poster: "/robotic-arms/dual-arm-robot-assembly/render/01.webp",
        title: "Base and wrist motion",
        description:
          "A 20-second digital pose study of base rotation and wrist movement.",
        duration: "0:20",
      },
      {
        src: "/robotic-arms/dual-arm-robot-assembly/exploded.mp4",
        poster: "/robotic-arms/dual-arm-robot-assembly/render/01.webp",
        title: "Exploded assembly",
        description:
          "The tall arm separates into functional modules and reassembles while the second arm remains in view.",
        duration: "0:12",
      },
    ],
  },
  {
    slug: "geared-gripper-v2",
    title: "Geared Gripper V2",
    kind: "End effector",
    eyebrow: "Jaw / Gear / Interface",
    summary:
      "A compact geared end effector with a jaw-motion study and an exploded component sequence.",
    description:
      "A focused study of a geared end-effector assembly. Blue jaws, satin aluminium mounting pieces, steel gear details and a black servo distinguish the functional elements. Motion and exploded views explore the jaw layout and component relationships.",
    overview: [
      "Supplied Gripper V2 CAD assembly with 13 visible component instances.",
      "Four studio renders cover the assembly, gears, jaw details and exploded layout.",
      "A 16-second jaw-motion study and a 12-second exploded/reassembly sequence.",
    ],
    features: [
      "Geared jaw mechanism and servo mounting arrangement.",
      "Blue jaw surfaces contrasted with silver mounting pieces and steel details.",
      "Component separation and exact return to the source assembly pose.",
    ],
    customisation: [
      "Jaw geometry and gripping surfaces developed around the workpiece.",
      "Robot-wrist interfaces, servo mounting and metal-finish concepts.",
      "Physical hardware and delivery are quoted separately after scope review.",
    ],
    credit:
      "KeyShot visualisation based on supplied Gripper V2 CAD, with reconstructed kinematic jaw motion and an illustrative exploded view.",
    cover: "/robotic-arms/geared-gripper-v2/render/01.webp",
    renders: [
      {
        src: "/robotic-arms/geared-gripper-v2/render/01.webp",
        alt: "Complete geared gripper CAD concept with blue jaws and a silver servo mount",
        caption: "Complete end-effector assembly.",
      },
      {
        src: "/robotic-arms/geared-gripper-v2/render/02.webp",
        alt: "Top view of the supplied gripper's gears and mounting components",
        caption: "Gear layout and mounting arrangement.",
      },
      {
        src: "/robotic-arms/geared-gripper-v2/render/03.webp",
        alt: "Close view of the blue jaws and steel gear details on Gripper V2",
        caption: "Jaw geometry and gear detail.",
      },
      {
        src: "/robotic-arms/geared-gripper-v2/render/04.webp",
        alt: "Exploded digital view of the Gripper V2 component assembly",
        caption: "Exploded component layout.",
      },
    ],
    videos: [
      {
        src: "/robotic-arms/geared-gripper-v2/motion.mp4",
        poster: "/robotic-arms/geared-gripper-v2/render/01.webp",
        title: "Jaw-motion study",
        description:
          "A 16-second kinematic visualisation of the supplied gripper closing and opening.",
        duration: "0:16",
      },
      {
        src: "/robotic-arms/geared-gripper-v2/exploded.mp4",
        poster: "/robotic-arms/geared-gripper-v2/render/04.webp",
        title: "Exploded gripper assembly",
        description:
          "Thirteen source components separate into an exploded layout and return to the assembled pose.",
        duration: "0:12",
      },
    ],
  },
];

export function getRobotProject(slug: string) {
  return ROBOT_PROJECTS.find((project) => project.slug === slug);
}
