import type { HeroId, TalentId } from './types';

export const CONTENT_VERSION = 'mach-gioi-0.1';

export const HEROES: Record<HeroId, {
  id: HeroId; name: string; title: string; description: string;
  skillName: string; skillDescription: string; color: string;
}> = {
  weaver: {
    id: 'weaver', name: 'Dệt Sư', title: 'Người nối những khả năng',
    description: 'Đổi vị trí, mở đường mới. Đọc hai điểm trên bàn và thay đổi cả hai trong một nhịp.',
    skillName: 'Chuyển Ấn',
    skillDescription: 'Dùng một mạch sẵn sàng để dịch hai quân khác của mình đến hai ô trống kề cạnh. Ba quân nguồn ngủ qua lượt kế tiếp của bạn.',
    color: '#76c8b5',
  },
  warden: {
    id: 'warden', name: 'Trấn Sư', title: 'Người gìn giữ ranh giới',
    description: 'Kiểm soát khoảng trống. Đóng hai đường tiếp cận để giành một nhịp chuẩn bị.',
    skillName: 'Khóa Ô',
    skillDescription: 'Dùng một mạch sẵn sàng để khóa hai ô trống kề quân nguồn. Khóa hết ở đầu lượt tiếp theo của bạn; ba quân nguồn ngủ lâu hơn một lượt.',
    color: '#d9aa70',
  },
};

export const TALENTS: Record<TalentId, {
  id: TalentId; hero: HeroId; name: string; description: string; tradeoff: string;
}> = {
  'long-weave': {
    id: 'long-weave', hero: 'weaver', name: 'Viễn Ấn',
    description: 'Chuyển Ấn vươn tới ô cách tối đa hai bước ngang/dọc.',
    tradeoff: 'Ba quân nguồn ngủ thêm một lượt của bạn.',
  },
  'diagonal-weave': {
    id: 'diagonal-weave', hero: 'weaver', name: 'Tà Tuyến',
    description: 'Chuyển Ấn có thể đi theo đường chéo. Kết hợp Viễn Ấn để mở rộng vùng dịch chuyển.',
    tradeoff: 'Ba quân nguồn ngủ thêm một lượt của bạn.',
  },
  'wide-seal': {
    id: 'wide-seal', hero: 'warden', name: 'Viễn Trấn',
    description: 'Khóa Ô vươn tới ô cách quân nguồn tối đa hai bước ngang/dọc.',
    tradeoff: 'Ba quân nguồn ngủ thêm một lượt của bạn.',
  },
  'diagonal-seal': {
    id: 'diagonal-seal', hero: 'warden', name: 'Bát Phương',
    description: 'Khóa Ô có thể chọn cả các ô chéo quanh mạch nguồn.',
    tradeoff: 'Ba quân nguồn ngủ thêm một lượt của bạn.',
  },
};

export const STAGES: {
  id: string; name: string; title: string; description: string;
  opponentName: string; opponentHero: HeroId; boss: boolean; ruleText: string;
}[] = [
  {
    id: 'silent-court', name: 'Tàn Viện', title: 'Đánh thức mạch đầu tiên',
    description: 'Trong sân viện bỏ quên, những quân ấn vẫn chờ một người đọc được thế cờ.',
    opponentName: 'Người Giữ Viện', opponentHero: 'weaver', boss: false,
    ruleText: 'Bạn đi trước. Nối từ năm quân đang thức để thắng. Một mạch gồm ba quân liên tiếp.',
  },
  {
    id: 'seal-gate', name: 'Đài Phong Ấn', title: 'Đi qua những khoảng đóng',
    description: 'Người gác đài dùng phong ấn để thay đổi đường đi. Hãy tìm nhịp mở trước khi lối cũ khép lại.',
    opponentName: 'Kẻ Gác Đài', opponentHero: 'warden', boss: false,
    ruleText: 'Bạn đi trước. Đối thủ có thể khóa hai ô trống trong một lượt. Quan sát thời điểm khóa hết hạn.',
  },
  {
    id: 'heart-of-weave', name: 'Tâm Mạch', title: 'Thử thách của Người Giữ Mạch',
    description: 'Mạch cuối cùng đòi hỏi sự kiên nhẫn. Một sức mạnh được dùng quá sớm có thể bỏ lại cả đội hình.',
    opponentName: 'Người Giữ Mạch', opponentHero: 'warden', boss: true,
    ruleText: 'Thủ lĩnh đi trước. Mọi kỹ năng của cả hai bên khiến quân nguồn ngủ thêm một lượt. Nâng cấp vẫn cộng thêm thời gian ngủ.',
  },
];
