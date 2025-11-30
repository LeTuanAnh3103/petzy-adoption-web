const mongoose = require('mongoose');
const CareGuide = require('../models/CareGuide');

async function run() {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/petzy';
  await mongoose.connect(uri);
  const samples = [
    {
      title: 'Dog Adoption Basics',
      species: 'dog',
      isApproved: true,
      sections: [
        { heading: 'Overview', content: 'Key points for adopting dogs.' },
        { heading: 'Checklist', content: '', checklist: [
          { text: 'Prepare food & water bowls' },
          { text: 'Schedule vet visit', doneByDefault: true },
        ]}
      ]
    },
    {
      title: 'Cat Care Essentials',
      species: 'cat',
      isApproved: true,
      sections: [
        { heading: 'Litter Training', content: 'How to set up litter box.' },
        { heading: 'Checklist', content: '', checklist: [
          { text: 'Buy litter & scoop' },
          { text: 'Place scratching post' }
        ]}
      ]
    }
  ];
  for (const s of samples) {
    const slug = s.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const existing = await CareGuide.findOne({ slug });
    if (!existing) await CareGuide.create({ ...s, slug });
  }
  console.log('Seeded care guides');
  await mongoose.disconnect();
}

run().catch(err => { console.error(err); process.exit(1); });
// backend/scripts/seedCareGuides.js
const mongoose = require('mongoose');
require('dotenv').config();
const CareGuide = require('../models/CareGuide');

const careGuidesData = [
  {
    title: "Complete Guide to Dog Nutrition",
    species: "Dog",
    breed: null,
    category: "nutrition",
    description: "Essential information about feeding your dog properly, including portion sizes, nutritional requirements, and food safety.",
    content: `Proper nutrition is the foundation of your dog's health and well-being. Understanding what, when, and how much to feed your canine companion is crucial.

BASIC NUTRITIONAL NEEDS:
Dogs require a balanced diet containing proteins, fats, carbohydrates, vitamins, and minerals. High-quality commercial dog foods are formulated to meet these needs, but understanding the basics helps you make informed choices.

PROTEIN REQUIREMENTS:
Adult dogs need at least 18% protein in their diet, while puppies require 22% or more. Quality protein sources include chicken, beef, fish, and eggs. Protein supports muscle development, immune function, and overall health.

FEEDING SCHEDULE:
- Puppies (under 6 months): 3-4 meals per day
- Adult dogs: 2 meals per day
- Senior dogs: 2 meals per day, adjusted for activity level

PORTION CONTROL:
Follow feeding guidelines on dog food packaging, but adjust based on your dog's:
- Age and life stage
- Activity level
- Body condition
- Metabolism

FOODS TO AVOID:
Never feed your dog chocolate, grapes, raisins, onions, garlic, xylitol, alcohol, or avocado. These are toxic to dogs and can cause serious health issues.

FRESH WATER:
Always provide clean, fresh water. Change water daily and ensure your dog has access to it at all times.

SPECIAL DIETARY NEEDS:
Some dogs may require special diets due to allergies, sensitivities, or health conditions. Consult your veterinarian if your dog shows signs of digestive upset, skin problems, or food sensitivities.`,
    checklist: [
      { text: "Provide fresh water", category: "daily" },
      { text: "Feed meals at consistent times", category: "daily" },
      { text: "Check food and water bowls cleanliness", category: "daily" },
      { text: "Monitor eating habits and appetite", category: "daily" },
      { text: "Weigh food portions accurately", category: "weekly" },
      { text: "Clean and sanitize food bowls", category: "weekly" },
      { text: "Check food expiration dates", category: "weekly" },
      { text: "Review body condition score", category: "monthly" },
      { text: "Evaluate food quality and brand", category: "monthly" },
      { text: "Consult vet about dietary needs", category: "initial" },
      { text: "Set up feeding schedule", category: "initial" }
    ],
    tips: [
      "Transition to new food gradually over 7-10 days to avoid digestive upset",
      "Measure food portions using a measuring cup, not just eyeballing",
      "Avoid feeding table scraps to prevent obesity and digestive issues",
      "Store dog food in airtight containers to maintain freshness",
      "Watch for signs of food allergies: itching, ear infections, or digestive problems"
    ],
    imageUrl: "https://images.unsplash.com/photo-1558788353-f76d92427f16?w=800"
  },
  {
    title: "Cat Health Care Essentials",
    species: "Cat",
    breed: null,
    category: "health",
    description: "Comprehensive guide to maintaining your cat's health, recognizing common health issues, and when to seek veterinary care.",
    content: `Cats are masters at hiding illness, making preventive care and health monitoring essential for cat owners.

ANNUAL VETERINARY VISITS:
Schedule yearly check-ups for adult cats and bi-annual visits for senior cats (7+ years). These visits help catch health issues early.

VACCINATION SCHEDULE:
Core vaccines protect against:
- Feline Panleukopenia (Distemper)
- Feline Herpesvirus
- Feline Calicivirus
- Rabies

PARASITE PREVENTION:
Protect your cat from fleas, ticks, heartworm, and intestinal parasites with monthly preventives. Indoor cats need protection too!

DENTAL HEALTH:
Dental disease affects 70% of cats over age 3. Signs include:
- Bad breath
- Difficulty eating
- Pawing at mouth
- Drooling

COMMON HEALTH ISSUES TO WATCH:
1. Urinary Problems: Straining to urinate, blood in urine, or frequent trips to litter box
2. Kidney Disease: Increased drinking, weight loss, vomiting
3. Hyperthyroidism: Weight loss despite good appetite, hyperactivity
4. Diabetes: Increased thirst, urination, and appetite with weight loss

WEIGHT MANAGEMENT:
Obesity is common in indoor cats. Maintain healthy weight through:
- Portion control
- Interactive play sessions
- Puzzle feeders
- Limited treats (less than 10% of daily calories)

GROOMING AND SKIN CARE:
Regular brushing reduces hairballs and helps you notice skin issues. Check for:
- Lumps or bumps
- Hair loss or bald patches
- Excessive scratching
- Wounds or scabs

SENIOR CAT CARE:
Cats over 7 years need extra attention:
- More frequent vet visits
- Blood work to monitor organ function
- Joint support supplements
- Easier access to resources (lower litter box sides)`,
    checklist: [
      { text: "Monitor food and water intake", category: "daily" },
      { text: "Check litter box usage", category: "daily" },
      { text: "Observe behavior and energy levels", category: "daily" },
      { text: "Brush coat to check for skin issues", category: "weekly" },
      { text: "Clean ears gently", category: "weekly" },
      { text: "Check eyes for discharge", category: "weekly" },
      { text: "Trim nails", category: "monthly" },
      { text: "Weigh your cat", category: "monthly" },
      { text: "Administer parasite prevention", category: "monthly" },
      { text: "Schedule annual vet exam", category: "initial" },
      { text: "Update vaccination records", category: "initial" },
      { text: "Microchip registration", category: "initial" }
    ],
    tips: [
      "Learn your cat's normal behavior to spot changes quickly",
      "Keep a health journal noting any unusual symptoms",
      "Create a cat first aid kit with basic supplies",
      "Know the location and hours of nearest emergency vet",
      "Take videos of concerning symptoms to show your vet"
    ],
    imageUrl: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800"
  },
  {
    title: "Puppy Training Fundamentals",
    species: "Dog",
    breed: null,
    category: "training",
    description: "Step-by-step guide to training your puppy, covering housetraining, basic commands, and socialization.",
    content: `Training your puppy establishes the foundation for a well-behaved, confident adult dog. Start early and be consistent!

HOUSE TRAINING BASICS:
Success depends on consistency, patience, and positive reinforcement.

Key principles:
- Take puppy out every 1-2 hours
- After meals, naps, and play sessions
- Use designated potty area
- Reward immediately after elimination
- Never punish accidents

CRATE TRAINING:
Crates provide security and aid in house training:
- Choose appropriate size (standing room only)
- Make it comfortable with bedding
- Never use as punishment
- Gradually increase time inside
- Maximum 3-4 hours for puppies

BASIC COMMANDS:
1. SIT: Hold treat above nose, move back over head, reward when bottom touches ground
2. STAY: Start with short durations, gradually increase distance
3. COME: Use high-value treats, practice in safe areas first
4. DOWN: Lure with treat from sit to lying position
5. LEAVE IT: Teach impulse control with treats

SOCIALIZATION WINDOW:
Critical period: 3-14 weeks of age
Expose puppy to:
- Different people (ages, appearances)
- Other vaccinated dogs
- Various environments
- Common sounds
- Car rides
- Handling (paws, ears, mouth)

BITE INHIBITION:
Puppies must learn appropriate mouth pressure:
- Yelp or say "ouch" when bitten too hard
- Stop play immediately
- Redirect to appropriate chew toys
- Never use physical punishment

LEASH TRAINING:
- Start indoors with collar/harness
- Let puppy wear collar before attaching leash
- Practice in low-distraction areas
- Reward walking beside you
- Stop when pulling, move forward when loose

COMMON MISTAKES TO AVOID:
- Inconsistent rules (sometimes allowed on couch)
- Delayed corrections (must be immediate)
- Insufficient exercise (burning energy helps focus)
- Skipping socialization
- Unrealistic expectations (puppies have short attention spans)`,
    checklist: [
      { text: "Practice basic commands (5-10 minutes)", category: "daily" },
      { text: "Provide mental stimulation", category: "daily" },
      { text: "Socialize with new experiences", category: "daily" },
      { text: "Potty breaks every 1-2 hours", category: "daily" },
      { text: "Attend puppy training class", category: "weekly" },
      { text: "Practice leash walking", category: "weekly" },
      { text: "Introduce new environments", category: "weekly" },
      { text: "Review and reinforce learned commands", category: "monthly" },
      { text: "Enroll in puppy kindergarten", category: "initial" },
      { text: "Puppy-proof home", category: "initial" },
      { text: "Purchase training supplies", category: "initial" }
    ],
    tips: [
      "Keep training sessions short (5-10 minutes) to maintain attention",
      "Use high-value treats (small, soft, smelly) for difficult behaviors",
      "End training on a positive note, even if just reviewing easy commands",
      "Train before meals when puppy is hungry and motivated",
      "All family members should use same commands and rules"
    ],
    imageUrl: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=800"
  },
  {
    title: "Cat Grooming Made Easy",
    species: "Cat",
    breed: null,
    category: "grooming",
    description: "Complete guide to grooming your cat, including brushing techniques, nail trimming, and bathing tips.",
    content: `Regular grooming keeps your cat healthy, comfortable, and strengthens your bond. Most cats can manage basic grooming, but they need your help too.

BRUSHING TECHNIQUES:
Frequency depends on coat length:
- Short-haired: Weekly
- Medium-haired: 2-3 times per week
- Long-haired: Daily

Brushing benefits:
- Reduces hairballs
- Distributes natural oils
- Removes loose fur
- Opportunity to check for skin issues
- Quality bonding time

TOOLS NEEDED:
- Slicker brush (removes loose fur and tangles)
- Metal comb (checks for remaining mats)
- Rubber brush (massages and removes loose hair)
- Mat splitter (for severe tangles)
- Nail clippers
- Styptic powder (stops bleeding if you cut quick)

NAIL TRIMMING:
Trim every 2-4 weeks:
1. Choose quiet time when cat is relaxed
2. Press gently on paw pad to extend claws
3. Identify the pink quick (blood vessel)
4. Cut only the clear tip, avoiding quick
5. Reward with treats
6. Start with just a few nails if cat is anxious

DEALING WITH MATS:
Prevention is key:
- Brush regularly, especially behind ears and under arms
- Use detangling spray for long-haired cats
- For severe mats, see professional groomer
- Never cut mats with scissors (risk cutting skin)

BATHING BASICS:
Most cats don't need regular baths, but when necessary:
- Use cat-specific shampoo only
- Fill tub with 3-4 inches lukewarm water
- Place rubber mat for traction
- Speak softly and move slowly
- Avoid face, especially eyes and ears
- Rinse thoroughly
- Wrap in towel and let cat groom dry

EAR CLEANING:
Monthly or as needed:
- Check for dirt, wax, or odor
- Use vet-approved ear cleaner
- Gently wipe visible parts with cotton ball
- Never use Q-tips inside ear canal
- Watch for signs of infection (redness, discharge)

EYE CARE:
- Wipe corners with damp cotton ball
- Use separate ball for each eye
- Wipe from inner to outer corner
- Contact vet if excessive tearing or discharge

DENTAL CARE:
Start young if possible:
- Use cat toothbrush and toothpaste
- Brush 2-3 times per week
- Focus on outer surfaces
- Offer dental treats
- Schedule professional cleanings`,
    checklist: [
      { text: "Quick brush session", category: "daily" },
      { text: "Check for mats and tangles", category: "daily" },
      { text: "Wipe eye corners if needed", category: "daily" },
      { text: "Thorough brushing session", category: "weekly" },
      { text: "Check ears for dirt or odor", category: "weekly" },
      { text: "Brush teeth", category: "weekly" },
      { text: "Trim nails", category: "monthly" },
      { text: "Deep grooming check", category: "monthly" },
      { text: "Get quality grooming tools", category: "initial" },
      { text: "Introduce grooming gradually", category: "initial" }
    ],
    tips: [
      "Start grooming routines when cat is young to build acceptance",
      "Keep sessions short and positive, stopping before cat becomes stressed",
      "Always reward with treats and praise during and after grooming",
      "Groom in a quiet area away from other pets",
      "If cat is aggressive during grooming, consult vet or professional groomer"
    ],
    imageUrl: "https://images.unsplash.com/photo-1615789591457-74a63395c990?w=800"
  },
  {
    title: "Understanding Dog Behavior",
    species: "Dog",
    breed: null,
    category: "behavior",
    description: "Learn to read and understand your dog's body language, common behaviors, and how to address behavioral issues.",
    content: `Understanding canine body language and behavior helps you communicate better with your dog and address problems early.

BODY LANGUAGE BASICS:
Dogs communicate primarily through body language. Learn to read these signals:

RELAXED DOG:
- Soft, slightly open mouth
- Relaxed ears (position varies by breed)
- Loose, wiggly body
- Tail in natural position, gentle wag

ALERT/INTERESTED:
- Ears forward
- Focused gaze
- Closed mouth or slightly open
- Tail raised but not stiff
- Weight shifted forward

FEARFUL/ANXIOUS:
- Ears back or flattened
- Wide eyes showing whites
- Lowered body posture
- Tail tucked
- Lip licking
- Yawning (stress signal)

AGGRESSIVE WARNINGS:
- Stiff, frozen body
- Direct stare
- Ears forward or pinned back
- Raised hackles
- Wrinkled muzzle
- Bared teeth
- Low growl

COMMON BEHAVIORS EXPLAINED:

BARKING:
- Alert barking: Warning of something unusual
- Attention-seeking: Wanting play, food, or interaction
- Fear/anxiety: Responding to scary stimuli
- Boredom: Under-exercised or under-stimulated

DIGGING:
- Instinctual behavior
- Seeking cool ground in hot weather
- Burying toys or treats
- Boredom or excess energy
- Escape attempts

JUMPING UP:
- Greeting behavior
- Attention-seeking
- Excitement
- Manage by teaching "four on the floor" and rewarding calm greetings

SEPARATION ANXIETY:
Signs:
- Destructive behavior when alone
- Excessive barking/howling
- House soiling
- Pacing or drooling
- Escape attempts

Management:
- Gradual desensitization to departures
- Create positive associations with alone time
- Provide mental stimulation (puzzle toys)
- Consider crate training
- Consult certified behaviorist for severe cases

RESOURCE GUARDING:
Prevention:
- Practice trading games (exchange item for treat)
- Hand-feed occasionally
- Approach dog's resources positively
- Never punish or forcibly take items

FEAR PERIODS:
Puppies experience fear periods around 8-11 weeks and 6-14 months:
- Expose to new things positively
- Don't force interactions
- Provide support without reinforcing fear
- Maintain routine and confidence

SIGNS OF STRESS:
- Excessive panting
- Drooling
- Trembling
- Pacing
- Destructive behavior
- Loss of appetite
- Excessive shedding

ENRICHMENT NEEDS:
Prevent behavioral problems with:
- Daily exercise (breed-appropriate)
- Mental stimulation (training, puzzles)
- Social interaction
- Consistent routine
- Safe chewing outlets`,
    checklist: [
      { text: "Provide mental stimulation", category: "daily" },
      { text: "Adequate physical exercise", category: "daily" },
      { text: "Practice training commands", category: "daily" },
      { text: "Social interaction time", category: "daily" },
      { text: "Try new enrichment activities", category: "weekly" },
      { text: "Evaluate behavior patterns", category: "weekly" },
      { text: "Review progress and challenges", category: "monthly" },
      { text: "Assess overall behavior health", category: "monthly" },
      { text: "Learn about breed-specific behaviors", category: "initial" },
      { text: "Set up enrichment routine", category: "initial" }
    ],
    tips: [
      "Video concerning behaviors to show trainer or vet",
      "Keep a behavior journal to identify triggers",
      "Never punish fear-based behaviors, as it increases fear",
      "Reward desired behaviors immediately and consistently",
      "Seek professional help early for aggressive or severe anxiety behaviors"
    ],
    imageUrl: "https://images.unsplash.com/photo-1561037404-61cd46aa615b?w=800"
  },
  {
    title: "First Aid Essentials for Pets",
    species: "Dog",
    breed: null,
    category: "health",
    description: "Essential first aid knowledge every pet owner should have, including emergency procedures and when to seek veterinary care.",
    content: `Being prepared for pet emergencies can save your pet's life. Learn basic first aid and know when professional help is needed.

EMERGENCY CONTACTS:
Keep these numbers readily available:
- Primary veterinarian
- Emergency veterinary hospital (24/7)
- Pet Poison Control: (888) 426-4435
- Your contact information (for pet sitter)

PET FIRST AID KIT:
Essential items:
- Gauze pads and rolls
- Adhesive tape
- Scissors (blunt-tipped)
- Tweezers
- Digital thermometer (normal: 100.5-102.5°F)
- Sterile saline solution
- Antibiotic ointment
- Hydrogen peroxide (for inducing vomiting only under vet guidance)
- Instant cold pack
- Towels and blankets
- Muzzle (even gentle pets may bite when hurt)
- Pet first aid manual
- Current photo of pet
- Medical records

COMMON EMERGENCIES:

CHOKING:
Signs: Pawing at mouth, difficulty breathing, blue tongue
Action:
1. Check mouth carefully for foreign object
2. If visible and easily removed, remove it
3. If not, perform Heimlich maneuver (research proper technique)
4. Rush to vet immediately

BLEEDING:
Minor wounds:
- Apply direct pressure with clean cloth
- Hold for 5-10 minutes
- Clean with saline solution
- Apply antibiotic ointment

Severe bleeding:
- Apply firm pressure with clean cloth
- Don't remove blood-soaked cloth, add more on top
- Elevate injury if possible
- Rush to emergency vet

POISONING:
Common toxins: chocolate, xylitol, grapes, antifreeze, medications
Action:
1. Call Pet Poison Control immediately
2. Have product label ready
3. Don't induce vomiting unless instructed
4. Bring product to vet

HEATSTROKE:
Signs: Heavy panting, drooling, vomiting, collapse
Action:
1. Move to cool area immediately
2. Apply cool (not ice cold) water to belly, paws, neck
3. Offer small amounts of water
4. Transport to vet immediately (even if seems recovered)

SEIZURES:
Action:
1. Move away from dangerous objects
2. Don't restrain or put anything in mouth
3. Time the seizure
4. Keep calm and speak softly
5. Contact vet after seizure ends (or if lasts >5 minutes)

FRACTURES:
Signs: Limping, not bearing weight, swelling, deformity
Action:
1. Minimize movement
2. Don't try to splint yourself
3. Transport carefully on board/stretcher
4. Seek immediate veterinary care

WHEN TO SEEK EMERGENCY CARE:
Immediate attention needed for:
- Difficulty breathing
- Unconsciousness
- Seizures
- Severe bleeding
- Suspected poisoning
- Bloated, painful abdomen
- Inability to urinate or defecate
- Eye injuries
- Paralysis
- Extreme lethargy or collapse
- Bite wounds from other animals

TRANSPORTING INJURED PET:
- Keep calm to avoid increasing stress
- Use carrier or box for cats/small dogs
- Make stretcher from board or blanket for large dogs
- Support injured areas
- Keep warm with blanket
- Have someone call vet en route

CPR BASICS:
Learn proper technique from professional:
- Check for breathing and pulse
- Clear airway
- Perform chest compressions (rate varies by size)
- Give rescue breaths
- Continue until breathing resumes or at vet

PREVENTION:
- Pet-proof home
- Secure toxic substances
- Supervise outdoor time
- Keep ID tags updated
- Regular vet check-ups
- Maintain healthy weight`,
    checklist: [
      { text: "Check first aid kit supplies", category: "monthly" },
      { text: "Review emergency contact numbers", category: "monthly" },
      { text: "Practice basic first aid techniques", category: "monthly" },
      { text: "Update medical records", category: "monthly" },
      { text: "Assemble complete first aid kit", category: "initial" },
      { text: "Take pet first aid course", category: "initial" },
      { text: "Identify nearest emergency vet", category: "initial" },
      { text: "Save Pet Poison Control number", category: "initial" }
    ],
    tips: [
      "Take a pet first aid class - reading isn't enough",
      "Practice muzzling and restraining techniques before emergency",
      "Keep first aid kit in easily accessible location",
      "Familiarize yourself with route to emergency vet",
      "Stay calm during emergencies - your pet senses your stress"
    ],
    imageUrl: "https://images.unsplash.com/photo-1530281700549-e82e7bf110d6?w=800"
  }
];

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('MongoDB Connected');
    
    // Clear existing care guides
    await CareGuide.deleteMany({});
    console.log('Cleared existing care guides');
    
    // Insert new care guides
    const guides = await CareGuide.insertMany(careGuidesData);
    console.log(`✅ Inserted ${guides.length} care guides successfully!`);
    
    guides.forEach(guide => {
      console.log(`  - ${guide.title} (${guide.species} - ${guide.category})`);
    });
    
    process.exit(0);
  })
  .catch(err => {
    console.error('Error:', err);
    process.exit(1);
  });
