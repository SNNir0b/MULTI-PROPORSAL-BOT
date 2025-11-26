import HMtai from 'hmtai';

const hmtai = new HMtai();

export async function getNSFWImage(tag: string): Promise<string> {
    const nsfw = hmtai.nsfw;

    // Normalize tag to lower case
    const normalizedTag = tag.toLowerCase();

    switch (normalizedTag) {
        case 'anal': return nsfw.anal();
        case 'ass': return nsfw.ass();
        case 'bdsm': return nsfw.bdsm();
        case 'cum': return nsfw.cum();
        case 'classic': return nsfw.classic();
        case 'creampie': return nsfw.creampie();
        case 'manga': return nsfw.manga();
        case 'femdom': return nsfw.femdom();
        case 'hentai': return nsfw.hentai();
        case 'incest': return nsfw.incest();
        case 'masturbation': return nsfw.masturbation();
        case 'public': return nsfw.public();
        case 'ero': return nsfw.ero();
        case 'orgy': return nsfw.orgy();
        case 'elves': return nsfw.elves();
        case 'yuri': return nsfw.yuri();
        case 'pantsu': return nsfw.pantsu();
        case 'glasses': return nsfw.glasses();
        case 'cuckold': return nsfw.cuckold();
        case 'blowjob': return nsfw.blowjob();
        case 'boobjob': return nsfw.boobjob();
        case 'footjob': return nsfw.footjoob(); // Library typo
        case 'handjob': return nsfw.handjoob(); // Library typo
        case 'boobs': return nsfw.boobs();
        case 'thighs': return nsfw.thighs();
        case 'pussy': return nsfw.pussy();
        case 'ahegao': return nsfw.ahegao();
        case 'gangbang': return nsfw.gangbang();
        case 'tentacles': return nsfw.tentacles();
        case 'uniform': return nsfw.uniform();
        case 'gif': return nsfw.gif();
        case 'nsfwneko': return nsfw.nsfwNeko();
        case 'nsfwwallpaper': return nsfw.nsfwMobileWallpaper();
        case 'zettai': return nsfw.zettaiRyouiki();
        case 'paizuri': return nsfw.boobjob();
        default:
            throw new Error(`Unknown NSFW tag: ${tag}`);
    }
}
