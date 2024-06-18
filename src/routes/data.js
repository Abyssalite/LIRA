export const projects = [
    {
        project_name: "welcome",
        title: "Welcome to the Aperture Science computer-aided enrichment center",
        description:
            "<p>We hope your brief detention in the relaxation vault has been a pleasant one.</p>" +
            "<p>Your specimen has been processed and we are now ready to begin the test proper." +
            "</p>",
        audios: [
            {
                audio_id: "intro",
                title: "Introduction",
                audio_src: "https://s3-us-west-2.amazonaws.com/s.cdpn.io/858/outfoxing.mp3",
                description: "Introduction to the project"
            },
            {
                audio_id: "test",
                title: "Test Audio",
                audio_src: "https://s3-us-west-2.amazonaws.com/s.cdpn.io/858/outfoxing.mp3",
                description: "Test audio description"
            }
        ]
    },
    {
        project_name: "safety",
        title: "Safety notice",
        description:
            "<p>While safety is one of many Enrichment Center Goals," +
            "the Aperture Science High Energy Pellet," +
            "seen to the left of the chamber, can and has caused permanent disabilities," +
            "such as vaporization. Please be careful.</p>",
        audios: [
            {
                audio_id: "notice",
                title: "Safety Notice",
                audio_src: "https://s3-us-west-2.amazonaws.com/s.cdpn.io/858/outfoxing.mp3",
                description: "Safety notice description"
            }
        ]
    },
    {
        project_name: "cake",
        title: "This was a triumph",
        description: "<p>I'm making a note here: HUGE SUCCESS.</p>",
        audios: [
            {
                audio_id: "success",
                title: "Success Story",
                audio_src: "https://s3-us-west-2.amazonaws.com/s.cdpn.io/858/outfoxing.mp3",
                description: "Success story description"
            }
        ]
    }
];
