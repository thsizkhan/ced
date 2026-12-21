// Launch metros for city pages. Cost factors are approximate local construction
// cost indexes relative to the US average (1.00), used to scale national ranges.
// Swap or add cities here; pages, sitemap and links update automatically.

export type Climate = 'hail' | 'hurricane' | 'heat' | 'freeze' | 'wind' | 'humid';

export type City = {
  slug: string;
  name: string;
  state: string;
  stateCode: string;
  costFactor: number;
  climate: Climate[];
  /** Typical decade most owner-occupied homes were built. */
  homeEra: string;
  /** One-paragraph local context written for this metro. */
  local: string;
  roofing: string;
  bathroom: string;
  windows: string;
  nearby: string[];
};

export const CITIES: City[] = [
  {
    slug: 'houston-tx', name: 'Houston', state: 'Texas', stateCode: 'TX', costFactor: 0.93,
    climate: ['hurricane', 'hail', 'heat', 'humid'], homeEra: '1970s to 2000s',
    local: 'Houston homes deal with Gulf storms, spring hail and long humid summers. Much of the housing stock is slab-on-grade ranch and two-story homes built from the 1970s onward, and there is no statewide contractor license for roofers or remodelers in Texas, so checking insurance and references matters more.',
    roofing: 'Wind-rated and impact-resistant (Class 4) shingles are popular in Houston because they can lower insurance premiums. After a named storm, expect higher demand and out-of-town “storm chasers”: get local references and never sign over insurance proceeds before you see a written scope.',
    bathroom: 'Humidity makes ventilation and waterproofing the priority in Houston bathrooms. On slab foundations, moving a toilet or shower drain means cutting concrete, which raises the cost of changing the layout.',
    windows: 'In Houston’s heat, a low solar heat gain (SHGC) rating matters more than a super-low U-factor. Coastal areas of Harris and Galveston counties may require impact-rated windows or shutters.',
    nearby: ['Katy', 'Sugar Land', 'The Woodlands', 'Pearland', 'Pasadena'],
  },
  {
    slug: 'dallas-tx', name: 'Dallas', state: 'Texas', stateCode: 'TX', costFactor: 0.94,
    climate: ['hail', 'heat', 'wind'], homeEra: '1960s to 2010s',
    local: 'Dallas–Fort Worth sits in one of the most active hail corridors in the country, and spring storms regularly trigger neighborhood-wide roof claims. Summers are long and hot, so attic ventilation and window glass choice have a real effect on cooling bills.',
    roofing: 'Class 4 impact-resistant shingles are common in Dallas and can earn an insurance discount. Because many roofs are replaced after hail claims, ask whether a quote matches the insurer’s scope line by line.',
    bathroom: 'Many Dallas homes from the 1970s and 1980s still have original hall baths with tub-shower combos, which makes tub-to-shower conversions and vanity upgrades the most requested projects.',
    windows: 'Low-E glass with a low SHGC is the main upgrade for Dallas heat. Older aluminum-frame windows are common here and are a frequent source of drafts and condensation.',
    nearby: ['Plano', 'Frisco', 'Irving', 'Garland', 'Richardson'],
  },
  {
    slug: 'san-antonio-tx', name: 'San Antonio', state: 'Texas', stateCode: 'TX', costFactor: 0.89,
    climate: ['hail', 'heat'], homeEra: '1980s to 2010s',
    local: 'San Antonio has some of the lowest remodeling labor costs among large US metros, along with intense summer sun and periodic severe hail on the north side. Large subdivisions built since the 1980s make up much of the market.',
    roofing: 'Hail is the main roofing risk in San Antonio, particularly in north and northwest neighborhoods. Light-colored or “cool roof” shingles can help with attic heat.',
    bathroom: 'Builder-grade baths from the 1990s and 2000s are the most common remodel in San Antonio. Keeping the layout and upgrading the shower and vanity gives the best value.',
    windows: 'Sun exposure on west-facing walls is the biggest window issue in San Antonio. Low-E, low-SHGC glass and solar screens are common choices.',
    nearby: ['New Braunfels', 'Schertz', 'Boerne', 'Converse', 'Helotes'],
  },
  {
    slug: 'austin-tx', name: 'Austin', state: 'Texas', stateCode: 'TX', costFactor: 0.98,
    climate: ['hail', 'heat'], homeEra: '1980s to 2010s',
    local: 'Austin’s fast growth has kept contractor schedules full and labor prices higher than elsewhere in Texas. The city of Austin also has its own permit process, so ask who pulls permits before work starts.',
    roofing: 'Hail and intense sun shorten roof life in Austin. Metal roofs are more common here than in other Texas metros, both for looks and for heat reflection.',
    bathroom: 'In Austin, curbless showers and large-format tile are popular in primary bath remodels. Expect longer lead times when contractors are busy.',
    windows: 'Austin homeowners often choose fiberglass or composite frames for darker exterior colors that hold up in the sun. Low-SHGC glass is the main efficiency upgrade.',
    nearby: ['Round Rock', 'Cedar Park', 'Georgetown', 'Pflugerville', 'Kyle'],
  },
  {
    slug: 'phoenix-az', name: 'Phoenix', state: 'Arizona', stateCode: 'AZ', costFactor: 0.96,
    climate: ['heat'], homeEra: '1970s to 2000s',
    local: 'Phoenix has extreme heat and intense UV for much of the year, which drives roofing and window decisions more than storms do. Arizona licenses contractors through the Registrar of Contractors (ROC), so you can look up any bidder’s license.',
    roofing: 'Tile roofs are common in Phoenix. The tile often lasts decades, but the underlayment beneath it wears out and is the usual reason for a “tile lift and relay.” Flat roofs with foam or coatings are also common.',
    bathroom: 'Hard water is a big factor in Phoenix bathrooms. Fixtures and glass with water-spot-resistant finishes, and a water softener, help new finishes last.',
    windows: 'In Phoenix, dual-pane low-E glass with a very low SHGC makes the biggest difference. Sun-facing windows on south and west walls should be replaced first.',
    nearby: ['Mesa', 'Chandler', 'Gilbert', 'Scottsdale', 'Glendale'],
  },
  {
    slug: 'atlanta-ga', name: 'Atlanta', state: 'Georgia', stateCode: 'GA', costFactor: 0.95,
    climate: ['hail', 'humid', 'wind'], homeEra: '1960s to 2000s',
    local: 'Atlanta’s mix of older in-town homes and large suburban subdivisions means a wide range of project types. Humid summers, spring thunderstorms and occasional hail affect roofs and windows across the metro.',
    roofing: 'Architectural shingles dominate in Atlanta. Trees overhanging roofs are common and lead to moss, clogged gutters and limb damage, so ask your roofer to check flashing and valleys.',
    bathroom: 'Many Atlanta homes from the 1980s and 1990s have dated primary baths with garden tubs. Replacing the tub with a larger walk-in shower is one of the most common remodels.',
    windows: 'Older Atlanta homes often have wood windows with failing seals. Vinyl and fiberglass replacements are most common, with low-E glass for summer heat.',
    nearby: ['Marietta', 'Alpharetta', 'Roswell', 'Decatur', 'Sandy Springs'],
  },
  {
    slug: 'charlotte-nc', name: 'Charlotte', state: 'North Carolina', stateCode: 'NC', costFactor: 0.92,
    climate: ['hail', 'humid', 'wind'], homeEra: '1980s to 2010s',
    local: 'Charlotte’s housing has grown fast since the 1990s, and many of those homes are now reaching the age for a first roof and first bath remodel. North Carolina requires a general contractor license for projects of $40,000 or more.',
    roofing: 'Many Charlotte subdivisions built in the 1990s and 2000s are on their original roofs, which is right at the end of a typical shingle lifespan. Spring hail and summer storms add to the demand.',
    bathroom: 'Charlotte homeowners often update builder-grade baths with tile showers and new vanities. Keeping the plumbing in place keeps most projects in the mid-range.',
    windows: 'Builder-grade vinyl windows from the 1990s and 2000s are common in Charlotte and often show failed seals. Insert replacements are usually possible.',
    nearby: ['Matthews', 'Huntersville', 'Concord', 'Mint Hill', 'Fort Mill'],
  },
  {
    slug: 'tampa-fl', name: 'Tampa', state: 'Florida', stateCode: 'FL', costFactor: 0.97,
    climate: ['hurricane', 'humid', 'heat'], homeEra: '1960s to 2000s',
    local: 'Tampa Bay homes must meet the Florida Building Code’s wind standards, and many insurers ask for a recent roof and opening protection to write a policy. Florida also licenses roofers and contractors at the state level, so check any bidder with the DBPR.',
    roofing: 'In Tampa, a roof older than 15 to 20 years can make insurance hard to get, so roof age drives many replacements. Ask for a wind mitigation inspection after the new roof, as it can lower premiums.',
    bathroom: 'Humidity and older cast-iron drains are common issues in Tampa bathrooms. Budget for possible drain repairs in homes built before the 1980s.',
    windows: 'Impact-rated windows are a major upgrade in Tampa. They protect against storms, can lower insurance premiums and reduce outside noise.',
    nearby: ['St. Petersburg', 'Clearwater', 'Brandon', 'Wesley Chapel', 'Riverview'],
  },
  {
    slug: 'orlando-fl', name: 'Orlando', state: 'Florida', stateCode: 'FL', costFactor: 0.95,
    climate: ['hurricane', 'humid', 'heat'], homeEra: '1980s to 2010s',
    local: 'Orlando has a large stock of 1980s to 2000s concrete-block homes. Hurricanes are a bit less severe inland than on the coast, but Florida wind codes and insurer roof-age rules still apply.',
    roofing: 'Insurers in Central Florida often want roofs under 15 years old. Most Orlando homes use architectural shingles, with some tile and metal in newer communities.',
    bathroom: 'Converting tubs to walk-in showers and replacing original builder vanities are the most common Orlando bath projects, often for aging-in-place.',
    windows: 'Impact windows are optional in much of Orlando but help with insurance and storms. Low-E glass with low SHGC is key for cooling costs.',
    nearby: ['Kissimmee', 'Winter Park', 'Sanford', 'Apopka', 'Oviedo'],
  },
  {
    slug: 'jacksonville-fl', name: 'Jacksonville', state: 'Florida', stateCode: 'FL', costFactor: 0.92,
    climate: ['hurricane', 'humid', 'heat'], homeEra: '1970s to 2010s',
    local: 'Jacksonville is one of the largest cities by area in the US, with older neighborhoods near the river and newer subdivisions to the south. It is exposed to Atlantic storms, and Florida’s wind code and state contractor licensing apply.',
    roofing: 'Insurers in Jacksonville often require roofs under 15 to 20 years old. Coastal homes near the beaches may need higher wind-rated installation.',
    bathroom: 'Older Jacksonville homes may have galvanized or cast-iron plumbing that is often replaced during a bath remodel. Ask for this to be priced separately.',
    windows: 'Homes near the coast in Jacksonville often choose impact-rated windows. Inland, standard low-E vinyl windows are the most common upgrade.',
    nearby: ['Orange Park', 'Ponte Vedra', 'Fleming Island', 'Atlantic Beach', 'St. Johns'],
  },
  {
    slug: 'miami-fl', name: 'Miami', state: 'Florida', stateCode: 'FL', costFactor: 1.08,
    climate: ['hurricane', 'humid', 'heat'], homeEra: '1950s to 2000s',
    local: 'Miami-Dade has the strictest building code in the country for wind. Roofing materials and windows must carry Miami-Dade Notice of Acceptance (NOA) approval, which raises costs compared with the rest of Florida.',
    roofing: 'In Miami, tile and metal roofs are common and must use NOA-approved products. Expect higher prices and longer permit times than the national average.',
    bathroom: 'Many Miami homes and condos have bathrooms on concrete slab with older cast-iron drains. Condo remodels also need association approval.',
    windows: 'Impact-rated windows and doors are standard in Miami-Dade and must meet the county’s impact testing. They cost much more than standard windows but often replace hurricane shutters.',
    nearby: ['Hialeah', 'Coral Gables', 'Kendall', 'Doral', 'Homestead'],
  },
  {
    slug: 'denver-co', name: 'Denver', state: 'Colorado', stateCode: 'CO', costFactor: 1.04,
    climate: ['hail', 'freeze', 'wind'], homeEra: '1950s to 2000s',
    local: 'The Front Range sees some of the most frequent damaging hail in the US, along with strong UV and freeze-thaw cycles. Many Colorado insurers now use percentage deductibles for wind and hail, which affects out-of-pocket costs.',
    roofing: 'Class 4 impact-resistant shingles are very common in Denver and can earn insurance discounts. Ice dams are also a risk, so ice-and-water shield along the eaves is standard.',
    bathroom: 'Denver’s older bungalows and ranches often have small bathrooms with limited space, so layout-preserving remodels with better storage are common.',
    windows: 'In Denver, look for a low U-factor for winter and low-E coatings for the strong high-altitude sun. Many older homes still have aluminum or single-pane windows.',
    nearby: ['Aurora', 'Lakewood', 'Littleton', 'Arvada', 'Westminster'],
  },
  {
    slug: 'nashville-tn', name: 'Nashville', state: 'Tennessee', stateCode: 'TN', costFactor: 0.95,
    climate: ['hail', 'wind', 'humid'], homeEra: '1950s to 2010s',
    local: 'Nashville’s growth has kept contractors busy, and spring storms bring hail and high winds. Tennessee requires a contractor license for projects of $25,000 or more, and a separate home improvement license in some counties.',
    roofing: 'Nashville roofs face spring hail, straight-line winds and occasional tornadoes. Wind-rated shingles and proper nailing patterns matter.',
    bathroom: 'Remodels of older Nashville ranches often uncover outdated wiring or plumbing. Plan a contingency of 10% to 15%.',
    windows: 'Many Nashville homes from the 1950s through the 1980s still have original windows. Vinyl and fiberglass replacements with low-E glass are most common.',
    nearby: ['Franklin', 'Brentwood', 'Murfreesboro', 'Hendersonville', 'Mount Juliet'],
  },
  {
    slug: 'chicago-il', name: 'Chicago', state: 'Illinois', stateCode: 'IL', costFactor: 1.14,
    climate: ['freeze', 'hail', 'wind'], homeEra: '1920s to 1970s',
    local: 'Chicago has some of the oldest housing among large US metros, from brick bungalows to two-flats, plus cold winters and union-scale labor that push prices above the national average. The city requires permits for most roofing, plumbing and window work.',
    roofing: 'Chicago bungalows often have low-slope or flat rear sections that need different materials than the shingled front. Ice-and-water shield is essential.',
    bathroom: 'Old Chicago bathrooms often have cast-iron tubs, plaster walls and galvanized pipes. Gut remodels are common and usually include plumbing updates.',
    windows: 'In Chicago’s cold winters, a low U-factor is the priority. Many bungalows have original wood or old aluminum storm windows, and lead-safe work rules apply to homes built before 1978.',
    nearby: ['Evanston', 'Oak Park', 'Naperville', 'Schaumburg', 'Skokie'],
  },
  {
    slug: 'columbus-oh', name: 'Columbus', state: 'Ohio', stateCode: 'OH', costFactor: 0.96,
    climate: ['freeze', 'hail', 'wind'], homeEra: '1950s to 2000s',
    local: 'Columbus has a mix of older homes near downtown and large suburbs built since the 1980s. Freeze-thaw cycles, spring storms and occasional hail affect roofs, while cold winters make window efficiency important.',
    roofing: 'Ice dams and wind are the main roof risks in Columbus. Ask for ice-and-water shield at the eaves and proper attic ventilation.',
    bathroom: 'Columbus homes from the 1990s and 2000s often have dated primary baths. Mid-range remodels with new showers and vanities are most common.',
    windows: 'Look for ENERGY STAR Northern-zone windows in Columbus. Double-pane low-E vinyl is the most common choice.',
    nearby: ['Dublin', 'Westerville', 'Hilliard', 'Grove City', 'Gahanna'],
  },
  {
    slug: 'indianapolis-in', name: 'Indianapolis', state: 'Indiana', stateCode: 'IN', costFactor: 0.94,
    climate: ['freeze', 'hail', 'wind'], homeEra: '1950s to 2000s',
    local: 'Indianapolis has affordable labor by Midwest standards, cold winters and an active spring storm season with hail and high winds.',
    roofing: 'Hail and wind claims drive many roof replacements in Indianapolis. Impact-resistant shingles can lower insurance premiums with some carriers.',
    bathroom: 'Most Indianapolis bath remodels keep the existing layout and replace the tub-shower, vanity and floor, which keeps costs mid-range.',
    windows: 'Cold winters make U-factor important in Indianapolis. Many 1960s to 1980s homes still have original aluminum or early vinyl windows.',
    nearby: ['Carmel', 'Fishers', 'Noblesville', 'Greenwood', 'Avon'],
  },
  {
    slug: 'kansas-city-mo', name: 'Kansas City', state: 'Missouri', stateCode: 'MO', costFactor: 0.97,
    climate: ['hail', 'wind', 'freeze'], homeEra: '1940s to 2000s',
    local: 'Kansas City sits in the heart of the central US hail belt, with strong spring storms and cold winters. The metro spans two states, so licensing and permits depend on which city you are in.',
    roofing: 'Hail is the top roofing issue in Kansas City, and impact-resistant shingles are common. Make sure your roofer is registered with your city, as many metro cities require it.',
    bathroom: 'Older Kansas City homes often have small hall baths with original tile. Many homeowners refresh rather than move fixtures to control cost.',
    windows: 'Kansas City has both hot summers and cold winters, so balanced low-E glass that handles both works best.',
    nearby: ['Overland Park', 'Olathe', 'Lee’s Summit', 'Independence', 'Shawnee'],
  },
  {
    slug: 'oklahoma-city-ok', name: 'Oklahoma City', state: 'Oklahoma', stateCode: 'OK', costFactor: 0.88,
    climate: ['hail', 'wind', 'heat'], homeEra: '1960s to 2000s',
    local: 'Oklahoma City has frequent severe hail, high winds and tornadoes, which make roof replacement one of the most common home projects. Oklahoma requires roofing contractors to register with the state Construction Industries Board.',
    roofing: 'Many Oklahoma City homeowners replace roofs several times over the life of the home because of hail. Class 4 shingles can bring a significant insurance discount in Oklahoma.',
    bathroom: 'Bath remodel prices in Oklahoma City are among the lowest of large metros. Walk-in shower conversions are popular.',
    windows: 'Hot summers and wind-driven storms make durable, well-sealed low-E windows the priority in Oklahoma City.',
    nearby: ['Edmond', 'Norman', 'Moore', 'Midwest City', 'Yukon'],
  },
  {
    slug: 'philadelphia-pa', name: 'Philadelphia', state: 'Pennsylvania', stateCode: 'PA', costFactor: 1.13,
    climate: ['freeze', 'wind', 'humid'], homeEra: '1900s to 1960s',
    local: 'Philadelphia’s rowhouses and twins are some of the oldest homes in any large US city. Flat roofs, shared walls and tight access make projects different from suburban work. Pennsylvania requires home improvement contractors to register with the Attorney General.',
    roofing: 'Most Philadelphia rowhouses have flat or low-slope roofs covered with modified bitumen, EPDM or a coating, not shingles. Prices are usually per job rather than by home size.',
    bathroom: 'Philadelphia rowhouse bathrooms are often small and on the second floor, and old plumbing and plaster add to the work. Carrying materials up narrow stairs adds labor.',
    windows: 'Many Philadelphia rowhouses have old wood or single-pane windows. Lead-safe practices are required for homes built before 1978.',
    nearby: ['Upper Darby', 'Cherry Hill', 'Norristown', 'King of Prussia', 'Bensalem'],
  },
  {
    slug: 'minneapolis-mn', name: 'Minneapolis', state: 'Minnesota', stateCode: 'MN', costFactor: 1.08,
    climate: ['freeze', 'hail', 'wind'], homeEra: '1920s to 1990s',
    local: 'Minneapolis–St. Paul has long, very cold winters, frequent summer hail and an older housing stock. Minnesota requires residential contractors to be state-licensed, which you can verify with the Department of Labor and Industry.',
    roofing: 'Ice dams are a major problem in Minneapolis. Good attic insulation and ventilation, plus ice-and-water shield, matter as much as the shingles. Hail claims are also common.',
    bathroom: 'Older Minneapolis homes often have small bathrooms with original tile. Heated floors are a popular upgrade in this climate.',
    windows: 'In Minneapolis, choose windows rated for the Northern climate zone, with a low U-factor. Triple-pane glass is more common here than in most of the country.',
    nearby: ['St. Paul', 'Bloomington', 'Edina', 'Plymouth', 'Maple Grove'],
  },
];

export function getCity(slug: string): City | null {
  return CITIES.find(c => c.slug === slug) ?? null;
}

export const CLIMATE_LABEL: Record<Climate, string> = {
  hail: 'Hail',
  hurricane: 'Hurricanes',
  heat: 'Extreme heat',
  freeze: 'Freeze-thaw & ice',
  wind: 'High winds',
  humid: 'Humidity',
};
