// Album and track data shared by the hero music players.
export interface Track {
  id: string;
  number: number;
  title: string;
  duration: string;
  audioUrl: string;
}

export interface Album {
  id: string;
  title: string;
  subtitle?: string;
  year: string;
  coverImage: string;
  centerLabelColor: string;
  storeUrl: string;
  tracks: Track[];
}

export const ALBUMS: Album[] = [
  {
    id: "be-here",
    title: "BE HERE",
    subtitle: "POP MUSIC",
    year: "2021",
    coverImage: "/images/album/be-here.png",
    centerLabelColor: "#4520b8",
    storeUrl: "/merch",
    tracks: [
      {
        id: "bh1",
        number: 1,
        title: "ARE WE THERE YET",
        duration: "3:30",
        audioUrl:
          "/api/audio?t=aHR0cHM6Ly83dGhoZWF2ZW5iYW5kLmNvbS93aW1weTcvMDElMjBCZSUyMEhlcmUvMDElMjBBcmUlMjBXZSUyMFRoZXJlJTIwWWV0Lm1wMw==",
      },
      {
        id: "bh2",
        number: 2,
        title: "COME WHAT MAY",
        duration: "3:30",
        audioUrl:
          "/api/audio?t=aHR0cHM6Ly83dGhoZWF2ZW5iYW5kLmNvbS93aW1weTcvMDElMjBCZSUyMEhlcmUvMDIlMjBDb21lJTIwV2hhdCUyME1heS5tcDM=",
      },
      {
        id: "bh3",
        number: 3,
        title: "FOR NEVER AND EVER",
        duration: "3:30",
        audioUrl:
          "/api/audio?t=aHR0cHM6Ly83dGhoZWF2ZW5iYW5kLmNvbS93aW1weTcvMDElMjBCZSUyMEhlcmUvMDMlMjBGb3IlMjBOZXZlciUyMGFuZCUyMEV2ZXIubXAz",
      },
      {
        id: "bh4",
        number: 4,
        title: "SUNDRESSES",
        duration: "3:30",
        audioUrl:
          "/api/audio?t=aHR0cHM6Ly83dGhoZWF2ZW5iYW5kLmNvbS93aW1weTcvMDElMjBCZSUyMEhlcmUvMDQlMjBTdW5kcmVzc2VzLm1wMw==",
      },
      {
        id: "bh5",
        number: 5,
        title: "AIN'T THAT JUST BEAUTIFUL",
        duration: "3:30",
        audioUrl:
          "/api/audio?t=aHR0cHM6Ly83dGhoZWF2ZW5iYW5kLmNvbS93aW1weTcvMDElMjBCZSUyMEhlcmUvMDUlMjBBaW50JTIwVGhhdCUyMEp1c3QlMjBCZWF1dGlmdWwubXAz",
      },
      {
        id: "bh6",
        number: 6,
        title: "MONSTER",
        duration: "3:30",
        audioUrl:
          "/api/audio?t=aHR0cHM6Ly83dGhoZWF2ZW5iYW5kLmNvbS93aW1weTcvMDElMjBCZSUyMEhlcmUvMDYlMjBNb25zdGVyLm1wMw==",
      },
      {
        id: "bh7",
        number: 7,
        title: "COUNTRY IN THE CITY",
        duration: "3:30",
        audioUrl:
          "/api/audio?t=aHR0cHM6Ly83dGhoZWF2ZW5iYW5kLmNvbS93aW1weTcvMDElMjBCZSUyMEhlcmUvMDclMjBDb3VudHJ5JTIwSW4lMjBUaGUlMjBDaXR5Lm1wMw==",
      },
      {
        id: "bh8",
        number: 8,
        title: "I LOVE THESE DAYS",
        duration: "3:30",
        audioUrl:
          "/api/audio?t=aHR0cHM6Ly83dGhoZWF2ZW5iYW5kLmNvbS93aW1weTcvMDElMjBCZSUyMEhlcmUvMDglMjBJJTIwTG92ZSUyMFRoZXNlJTIwRGF5cy5tcDM=",
      },
      {
        id: "bh9",
        number: 9,
        title: "INFINITY AND A DAY",
        duration: "3:30",
        audioUrl:
          "/api/audio?t=aHR0cHM6Ly83dGhoZWF2ZW5iYW5kLmNvbS93aW1weTcvMDElMjBCZSUyMEhlcmUvMDklMjBJbmZpbml0eSUyMEFuZCUyMEElMjBEYXkubXAz",
      },
      {
        id: "bh10",
        number: 10,
        title: "LEGENDS",
        duration: "3:30",
        audioUrl:
          "/api/audio?t=aHR0cHM6Ly83dGhoZWF2ZW5iYW5kLmNvbS93aW1weTcvMDElMjBCZSUyMEhlcmUvMTAlMjBMZWdlbmRzLm1wMw==",
      },
      {
        id: "bh11",
        number: 11,
        title: "GET BACK UP AGAIN",
        duration: "3:30",
        audioUrl:
          "/api/audio?t=aHR0cHM6Ly83dGhoZWF2ZW5iYW5kLmNvbS93aW1weTcvMDElMjBCZSUyMEhlcmUvMTElMjJHZXQlMjBCYWNrJTIwVXAlMjBBZ2Fpbi5tcDM=",
      },
      {
        id: "bh12",
        number: 12,
        title: "TAKE A RIDE OF LIFE",
        duration: "3:30",
        audioUrl:
          "/api/audio?t=aHR0cHM6Ly83dGhoZWF2ZW5iYW5kLmNvbS93aW1weTcvMDElMjBCZSUyMEhlcmUvMTIlMjJUYWtlJTIwQSUyMFJpZGUlMjBPZiUyMExpZmUubXAz",
      },
      {
        id: "bh13",
        number: 13,
        title: "SATURDAY NIGHT",
        duration: "3:30",
        audioUrl:
          "/api/audio?t=aHR0cHM6Ly83dGhoZWF2ZW5iYW5kLmNvbS93aW1weTcvMDElMjBCZSUyMEhlcmUvMTMlMjJTYXR1cmRheSUyME5pZ2h0Lm1wMw==",
      },
      {
        id: "bh14",
        number: 14,
        title: "I WANNA SEE YOU SHINE",
        duration: "3:30",
        audioUrl:
          "/api/audio?t=aHR0cHM6Ly83dGhoZWF2ZW5iYW5kLmNvbS93aW1weTcvMDElMjBCZSUyMEhlcmUvMTQlMjJJJTIwV2FubmElMjBTZWUlMjBZb3UlMjBTaGluZS5tcDM=",
      },
    ],
  },
  {
    id: "color-in-motion",
    title: "COLOR IN MOTION",
    subtitle: "7TH HEAVEN",
    year: "2018",
    coverImage: "/images/album/colot-in-motion.png",
    centerLabelColor: "#7448f2",
    storeUrl: "/merch",
    tracks: [
      {
        id: "cim1",
        number: 1,
        title: "THIS IS WHERE THE PARTY'S AT",
        duration: "3:30",
        audioUrl:
          "/api/audio?t=aHR0cHM6Ly83dGhoZWF2ZW5iYW5kLmNvbS93aW1weTcvMDclMjBDb2xvciUyMEluJTIwTW90aW9uLzAxJTIwVGhpcyUyMElzJTIwV2hlcmUlMjBUaGUlMjBQYXJ0eSUyN3MlMjBBdC5tcDM=",
      },
      {
        id: "cim2",
        number: 2,
        title: "WONDERFUL WORLD",
        duration: "3:30",
        audioUrl:
          "/api/audio?t=aHR0cHM6Ly83dGhoZWF2ZW5iYW5kLmNvbS93aW1weTcvMDclMjBDb2xvciUyMEluJTIwTW90aW9uLzAyJTIwV29uZGVyZnVsJTIwV29ybGQubXAz",
      },
      {
        id: "cim3",
        number: 3,
        title: "SAY IT ALREADY",
        duration: "3:30",
        audioUrl:
          "/api/audio?t=aHR0cHM6Ly83dGhoZWF2ZW5iYW5kLmNvbS93aW1weTcvMDclMjBDb2xvciUyMEluJTIwTW90aW9uLzAzJTIwU2F5JTIwSXQlMjBBbHJlYWR5Lm1wMw==",
      },
      {
        id: "cim4",
        number: 4,
        title: "TIME AND AGAIN",
        duration: "3:30",
        audioUrl:
          "/api/audio?t=aHR0cHM6Ly83dGhoZWF2ZW5iYW5kLmNvbS93aW1weTcvMDclMjBDb2xvciUyMEluJTIwTW90aW9uLzA0JTIwVGltZSUyMEFuZCUyMEFnYWluLm1wMw==",
      },
      {
        id: "cim5",
        number: 5,
        title: "BETTER LUCK NEXT TIME",
        duration: "3:30",
        audioUrl:
          "/api/audio?t=aHR0cHM6Ly83dGhoZWF2ZW5iYW5kLmNvbS93aW1weTcvMDclMjBDb2xvciUyMEluJTIwTW90aW9uLzA1JTIwQmV0dGVyJTIwTHVjayUyME5leHQlMjBUaW1lLm1wMw==",
      },
      {
        id: "cim6",
        number: 6,
        title: "I SEE YOU SMILE",
        duration: "3:30",
        audioUrl:
          "/api/audio?t=aHR0cHM6Ly83dGhoZWF2ZW5iYW5kLmNvbS93aW1weTcvMDclMjBDb2xvciUyMEluJTIwTW90aW9uLzA2JTIwSSUyMFNlZSUyMFlvdSUyMFNtaWxlLm1wMw==",
      },
      {
        id: "cim7",
        number: 7,
        title: "MAKE YOU LOVE ME",
        duration: "3:30",
        audioUrl:
          "/api/audio?t=aHR0cHM6Ly83dGhoZWF2ZW5iYW5kLmNvbS93aW1weTcvMDclMjBDb2xvciUyMEluJTIwTW90aW9uLzA3JTIwTWFrZSUyMFlvdSUyMExvdmUlMjBNZS5tcDM=",
      },
      {
        id: "cim8",
        number: 8,
        title: "HAPPY NOW",
        duration: "3:30",
        audioUrl:
          "/api/audio?t=aHR0cHM6Ly83dGhoZWF2ZW5iYW5kLmNvbS93aW1weTcvMDclMjBDb2xvciUyMEluJTIwTW90aW9uLzA4JTIwSGFwcHklMjJOb3cubXAz",
      },
      {
        id: "cim9",
        number: 9,
        title: "PICKING UP THE PIECES",
        duration: "3:30",
        audioUrl:
          "/api/audio?t=aHR0cHM6Ly83dGhoZWF2ZW5iYW5kLmNvbS93aW1weTcvMDclMjBDb2xvciUyMEluJTIwTW90aW9uLzA5JTIwUGlja2luZyUyMFVwJTIwVGhlJTIwUGllY2VzLm1wMw==",
      },
      {
        id: "cim10",
        number: 10,
        title: "CLOSEST THING",
        duration: "3:30",
        audioUrl:
          "/api/audio?t=aHR0cHM6Ly83dGhoZWF2ZW5iYW5kLmNvbS93aW1weTcvMDclMjBDb2xvciUyMEluJTIwTW90aW9uLzEwJTIwQ2xvc2VzdCUyMFRoaW5nLm1wMw==",
      },
    ],
  },
  {
    id: "luminous",
    title: "LUMINOUS",
    subtitle: "7TH HEAVEN",
    year: "2017",
    coverImage: "/images/album/luminous.png",
    centerLabelColor: "#7448f2",
    storeUrl: "/merch",
    tracks: [
      {
        id: "lu1",
        number: 1,
        title: "HOME",
        duration: "3:30",
        audioUrl:
          "/api/audio?t=aHR0cHM6Ly83dGhoZWF2ZW5iYW5kLmNvbS93aW1weTcvMDklMjBMdW1pbm91cy8wMSUyMEhvbWUubXAz",
      },
      {
        id: "lu2",
        number: 2,
        title: "BEAUTIFUL LIFE",
        duration: "3:30",
        audioUrl:
          "/api/audio?t=aHR0cHM6Ly83dGhoZWF2ZW5iYW5kLmNvbS93aW1weTcvMDklMjBMdW1pbm91cy8wMiUyMEJlYXV0aWZ1bCUyMExpZmUubXAz",
      },
      {
        id: "lu3",
        number: 3,
        title: "MIDWEST GIRL IN THE SUMMERTIME",
        duration: "3:30",
        audioUrl:
          "/api/audio?t=aHR0cHM6Ly83dGhoZWF2ZW5iYW5kLmNvbS93aW1weTcvMDklMjBMdW1pbm91cy8wMyUyME1pZHdlc3QlMjBHaXJsJTIwaW4lMjB0aGUlMjJTdW1tZXJ0aW1lLm1wMw==",
      },
      {
        id: "lu4",
        number: 4,
        title: "ALWAYS",
        duration: "3:30",
        audioUrl:
          "/api/audio?t=aHR0cHM6Ly83dGhoZWF2ZW5iYW5kLmNvbS93aW1weTcvMDklMjBMdW1pbm91cy8wNCUyMEFsd2F5cy5tcDM=",
      },
      {
        id: "lu5",
        number: 5,
        title: "IF YOU CHANGE YOUR MIND",
        duration: "3:30",
        audioUrl:
          "/api/audio?t=aHR0cHM6Ly83dGhoZWF2ZW5iYW5kLmNvbS93aW1weTcvMDklMjBMdW1pbm91cy8wNSUyMklmJTIwWW91JTIwQ2hhbmdlJTIwWW91ciUyME1pbmQubXAz",
      },
      {
        id: "lu6",
        number: 6,
        title: "CONTACT",
        duration: "3:30",
        audioUrl:
          "/api/audio?t=aHR0cHM6Ly83dGhoZWF2ZW5iYW5kLmNvbS93aW1weTcvMDklMjBMdW1pbm91cy8wNiUyMkNvbnRhY3QubXAz",
      },
      {
        id: "lu7",
        number: 7,
        title: "FORGET ABOUT ME",
        duration: "3:30",
        audioUrl:
          "/api/audio?t=aHR0cHM6Ly83dGhoZWF2ZW5iYW5kLmNvbS93aW1weTcvMDklMjBMdW1pbm91cy8wNyUyMkZvcmdldCUyMkFib3V0JTIyTWUubXAz",
      },
      {
        id: "lu8",
        number: 8,
        title: "EYES WIDE OPEN",
        duration: "3:30",
        audioUrl:
          "/api/audio?t=aHR0cHM6Ly83dGhoZWF2ZW5iYW5kLmNvbS93aW1weTcvMDklMjBMdW1pbm91cy8wOCUyMkV5ZXMlMjJXaWRlJTIyT3Blbi5tcDM=",
      },
      {
        id: "lu9",
        number: 9,
        title: "SO WONDERFUL",
        duration: "3:30",
        audioUrl:
          "/api/audio?t=aHR0cHM6Ly83dGhoZWF2ZW5iYW5kLmNvbS93aW1weTcvMDklMjBMdW1pbm91cy8wOSUyMlNvJTIyV29uZGVyZnVsLm1wMw==",
      },
      {
        id: "lu10",
        number: 10,
        title: "SOS",
        duration: "3:30",
        audioUrl:
          "/api/audio?t=aHR0cHM6Ly83dGhoZWF2ZW5iYW5kLmNvbS93aW1weTcvMDklMjBMdW1pbm91cy8xMCUyMlNPUy5tcDM=",
      },
    ],
  },
];
