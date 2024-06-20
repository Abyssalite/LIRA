export const projects = [
    {
        projectName: "welcome",
        title: "Welcome to the Aperture Science computer-aided enrichment center",
        description:
            "<p>We hope your brief detention in the relaxation vault has been a pleasant one.</p>" +
            "<p>Your specimen has been processed and we are now ready to begin the test proper." +
            "</p>",
        audios: [
            {
                audioId: "intro",
                title: "Introduction",
                audioSrc: "https://s3-us-west-2.amazonaws.com/s.cdpn.io/858/outfoxing.mp3",
                description: "Introduction to the project"
            },
            {
                audioId: "test",
                title: "Test Audio",
                audioSrc: "https://s3-us-west-2.amazonaws.com/s.cdpn.io/858/outfoxing.mp3",
                description: "Test audio description"
            }
        ]
    },
    {
        projectName: "safety",
        title: "Safety notice",
        description:
            "<p>While safety is one of many Enrichment Center Goals," +
            "the Aperture Science High Energy Pellet," +
            "seen to the left of the chamber, can and has caused permanent disabilities," +
            "such as vaporization. Please be careful.</p>",
        audios: [
            {
                audioId: "notice",
                title: "Safety Notice",
                audioSrc: "https://s3-us-west-2.amazonaws.com/s.cdpn.io/858/outfoxing.mp3",
                description: "Safety notice description"
            }
        ]
    },
    {
        projectName: "cake",
        title: "This was a triumph",
        description: "<p>I'm making a note here: HUGE SUCCESS.</p>",
        audios: [
            {
                audioId: "success",
                title: "Success Story",
                audioSrc: "https://s3-us-west-2.amazonaws.com/s.cdpn.io/858/outfoxing.mp3",
                description: "Success story description"
            }
        ]
    }
];
