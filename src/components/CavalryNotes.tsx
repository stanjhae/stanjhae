import { Box } from './primitives/Box';
const lyrics =
  "I'm thrilled to announce, I'm pleased to share,\nI'm honoured, I'm humbled, I'm proud to declare...\nI'm unemployed.\n\nDecember first, I resigned, No new job, just peace of mind.\nHad to make some difficult decisions...\nAfter careful consideration, I've decided not to move forward\nwith LinkedIn Premium.\n\nBeen writing code since twenty-fourteen, Before AI was part of the team.\nNow I've got agents reporting to me, I'm back in management, technically.\nA little code augmentation, AI-assisted, Silicon implants? I couldn't resist it.\nYou can look at my frontend, But don't touch my backend.\nThat's a production environment.\n\nWho do you call when production's down?\nWhen the guy who built it is no longer around?\nWhen the demo's tomorrow, nothing is fixed,\nAnd the feature you promised doesn't even exist?\n\nSend for the cavalry! Send for the cavalry!\nYou asked for an engineer?\nI'm the cavalry.\n\nReact with the Next put the Node in the Nest Typing my JavaScript running my tests\nFintech payments blockchain streaming Building deploying debugging repeating\nDatabases interfaces native applications\nReal-time systems and third-party integrations!\nDid I pass the A T S?\nCan I speak to a human next? Or is there another assessment test?\n\nBeen a developer, been a CTO, Been in the boardroom, still in the code.\nI've been the team lead, I've been the team,\nBeen the founder selling people on a dream.\nI've written the pitch, I've pitched the vision,\nI've funded the consequences of my own decisions.\nI speak fluent business, I speak fluent tech,\nI can build the thing I just pitched on the deck.\n\nStaff Engineer? Principal? Founding? Team Lead? Head of Engineering?\nHands-on CTO? Keep them coming. Forward Deployed Engineer?\nOf course. I'm the cavalry.\n\n\"Can you start immediately?\" Absolutely.\n\"Would you work for equity?\"\nIdeally, But unfortunately,\nMy landlord's more interested In changing locks than trading stocks.\n\"What's your biggest weakness?\" Apparently, I make music when I'm supposed\nto be applying for jobs.\n\nSend for the cavalry! Send for the cavalry!\nYou asked for an engineer? I'm the cavalry.\n\nDubai based, available globally, Open to work, effective immediately.\n\nAnd to the recruiter watching this... Yes, you can share my profile\nwith the hiring manager. And yes...\nI've attached my CV.\nYou're listening to it.";
export function CavalryNotes() {
  return (
    <Box className="reading cavalry-notes">
      <Box as="h2">Why a musical CV?</Box>
      <Box as="p">
        I wanted to introduce myself to the people reading my CV. I write code, I make music, and
        I’ve spent enough time on LinkedIn to know how the first verse had to start.
      </Box>
      <Box as="p">
        “I’m thrilled to announce…” Thrilled to announce what, exactly? I was unemployed.
      </Box>
      <Box as="p">
        <Box as="strong">Music and video production</Box> · Stanjhae Orji
      </Box>
      <Box as="details">
        <Box as="summary">Lyrics</Box>
        <Box as="p" className="whitespace-pre-line">
          {lyrics}
        </Box>
      </Box>
    </Box>
  );
}
