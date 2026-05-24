import type { DemoData } from "@/types/demo";

export const demoData: DemoData = {
  sources: [
    {
      id: "source-childcare-policy",
      title: "育児・介護休業規程.pdf",
      type: "policyPdf",
      location: "Drive / 人事規程 / 2026",
      updatedAt: "2026年5月20日",
      highlights: [
        "育児休業の対象者と申請条件を確認",
        "休業中の連絡、復職面談、延長申請の扱いを確認",
        "雇用形態ごとの適用条件を確認"
      ]
    },
    {
      id: "source-work-rule",
      title: "就業規則_2026年改訂版.pdf",
      type: "workRule",
      location: "Drive / 就業規則 / 最新",
      updatedAt: "2026年5月22日",
      highlights: [
        "育児休業の取得期間が最長1年6ヶ月に変更",
        "申請期限が1ヶ月前から2週間前に変更",
        "副業・兼業は事前相談が必要"
      ]
    },
    {
      id: "source-onboarding",
      title: "新人オンボーディング資料",
      type: "driveDoc",
      location: "Drive / Onboarding / 福利厚生",
      updatedAt: "2026年4月18日",
      highlights: [
        "入社時に案内している福利厚生の概要",
        "休職・休業に関する相談窓口",
        "人事ポータルと申請フォームへのリンク"
      ]
    },
    {
      id: "source-chat-log",
      title: "育休Q&Aチャットログ",
      type: "chatLog",
      location: "Google Chat / #人事問い合わせ",
      updatedAt: "2026年5月16日",
      highlights: [
        "育休申請の流れに関する過去の問い合わせ",
        "副業相談に対する人事からの回答",
        "復職前面談の日程調整に関する案内"
      ]
    }
  ],
  manuals: [
    {
      id: "manual-childcare",
      title: "育児休業の申請手順",
      url: "https://docs.example.invalid/hr/childcare-leave",
      status: "draft",
      updatedAt: "2026年5月22日",
      owner: "人事部",
      sourceIds: [
        "source-childcare-policy",
        "source-work-rule",
        "source-onboarding",
        "source-chat-log"
      ],
      sections: [
        {
          id: "section-before",
          heading: "申請前に確認すること",
          body: "取得開始希望日、対象条件、給与・社会保険への影響を確認します。不明点がある場合は、申請前に人事労務チームへ相談してください。"
        },
        {
          id: "section-deadline",
          heading: "申請期限と必要書類",
          body: "取得開始予定日の2週間前までに、人事ポータルから育児休業申請書を提出します。出生予定日または出生年月日が確認できる書類もあわせて添付してください。"
        },
        {
          id: "section-route",
          heading: "上長・人事への連絡手順",
          body: "まず上長へ取得予定を共有し、業務引き継ぎの見通しを確認します。その後、人事ポータルから申請してください。人事労務チームが内容を確認し、必要に応じて面談日程を案内します。"
        },
        {
          id: "section-return",
          heading: "休業中の連絡と復職準備",
          body: "休業中の会社からの連絡は、原則として人事労務チームが窓口になります。復職予定日の1ヶ月前を目安に、復職時期や勤務条件を確認する面談を行います。"
        },
        {
          id: "section-faq",
          heading: "よくある質問",
          body: "休業期間の延長、分割取得、保育園入園時期に関する相談は個別確認が必要です。状況が決まり次第、人事労務チームへ連絡してください。"
        }
      ]
    },
    {
      id: "manual-onboarding",
      title: "入社時オリエンテーション資料",
      pathLabel: "福利厚生",
      url: "https://docs.example.invalid/hr/onboarding-benefits",
      status: "updateProposed",
      updatedAt: "2026年4月18日",
      owner: "人事部",
      sourceIds: ["source-onboarding", "source-work-rule"],
      sections: [
        {
          id: "section-benefit",
          heading: "福利厚生",
          body: "休業制度、慶弔、健康診断、自己学習補助など、入社後に利用できる制度の概要をまとめています。"
        }
      ]
    },
    {
      id: "manual-handover",
      title: "人事労務対応メモ",
      pathLabel: "育休対応",
      url: "https://docs.example.invalid/hr/handover-childcare",
      status: "updateProposed",
      updatedAt: "2026年3月30日",
      owner: "総務部",
      sourceIds: ["source-childcare-policy", "source-work-rule", "source-chat-log"],
      sections: [
        {
          id: "section-handover",
          heading: "育休対応",
          body: "申請受付、書類確認、社労士連携、復職前面談までの対応手順をまとめています。"
        }
      ]
    }
  ],
  updateProposals: [
    {
      id: "proposal-childcare",
      manualId: "manual-childcare",
      title: "育児休業の申請手順",
      priority: "high",
      changeCount: 3,
      diffItems: [
        {
          id: "diff-period",
          sectionTitle: "申請前に確認すること",
          before: "育児休業の取得期間は原則1年です。",
          after: "育児休業の取得期間は、条件を満たす場合に最長1年6ヶ月まで延長できます。",
          reason: "2026年5月改訂の就業規則に合わせて、延長可能期間の説明を更新します。",
          evidenceSourceIds: ["source-work-rule", "source-childcare-policy"]
        },
        {
          id: "diff-deadline",
          sectionTitle: "申請期限と必要書類",
          before: "取得開始予定日の1ヶ月前までに申請してください。",
          after: "取得開始予定日の2週間前までに、人事ポータルから申請してください。",
          reason: "申請期限と申請経路が変更されたため、手順本文とチェックリストを更新します。",
          evidenceSourceIds: ["source-work-rule"]
        },
        {
          id: "diff-target",
          sectionTitle: "対象者",
          before: "対象者は原則として正社員です。",
          after: "雇用形態にかかわらず、規程に定める条件を満たす社員が対象です。",
          reason: "雇用形態ごとの対象条件が改訂規程で整理されたため、対象者の説明を更新します。",
          evidenceSourceIds: ["source-childcare-policy"]
        }
      ]
    },
    {
      id: "proposal-onboarding",
      manualId: "manual-onboarding",
      title: "入社時オリエンテーション資料",
      pathLabel: "福利厚生",
      priority: "medium",
      changeCount: 1,
      diffItems: [
        {
          id: "diff-onboarding-deadline",
          sectionTitle: "福利厚生",
          before: "育児休業を取得する場合は、1ヶ月前までに人事へ相談します。",
          after: "育児休業を取得する場合は、取得開始予定日の2週間前までに人事ポータルから申請します。",
          reason: "入社時に配布する福利厚生資料の申請期限を、最新の就業規則に合わせます。",
          evidenceSourceIds: ["source-work-rule", "source-onboarding"]
        }
      ]
    },
    {
      id: "proposal-handover",
      manualId: "manual-handover",
      title: "人事労務対応メモ",
      pathLabel: "育休対応",
      priority: "medium",
      changeCount: 2,
      diffItems: [
        {
          id: "diff-handover-period",
          sectionTitle: "育休対応",
          before: "最長1年の休業期間を前提に復職面談を設定します。",
          after: "最長1年6ヶ月の休業期間を前提に、復職面談と延長希望の確認を設定します。",
          reason: "休業期間の延長に伴い、人事労務側の対応手順を更新します。",
          evidenceSourceIds: ["source-work-rule"]
        },
        {
          id: "diff-handover-chat",
          sectionTitle: "問い合わせ対応",
          before: "副業に関する相談があった場合は、人事へ確認します。",
          after: "副業に関する相談があった場合は、就業規則第28条を確認したうえで、人事労務チームへの事前相談を案内します。",
          reason: "過去の問い合わせで繰り返し発生しているため、一次回答時の案内文を追記します。",
          evidenceSourceIds: ["source-work-rule", "source-chat-log"]
        }
      ]
    }
  ],
  accessAnswers: [
    {
      id: "answer-procedure",
      question: "育児休業の申請手順を確認したいです",
      relatedManualId: "manual-childcare",
      answer:
        "最新の「育児休業の申請手順」を確認してください。申請前の確認事項、必要書類、上長への共有、人事労務チームへの申請、復職準備までまとまっています。",
      summary: [
        "取得開始予定日の2週間前までに人事ポータルから申請します。",
        "育児休業申請書と、出生予定日または出生年月日が確認できる書類を提出します。",
        "取得時期や引き継ぎに不安がある場合は、申請前に人事労務チームへ相談できます。"
      ],
      evidenceSourceIds: ["source-childcare-policy", "source-work-rule"]
    },
    {
      id: "answer-sidejob",
      question: "育児休業中に副業はできますか？",
      answer:
        "育児休業の申請手順には明記がありません。就業規則第28条と過去の問い合わせでは、副業・兼業は事前相談と会社承認が必要とされています。育児休業中の就業実態や給付への影響があるため、開始前に人事労務チームへ相談してください。",
      summary: [
        "該当マニュアルに明記がないため、就業規則と過去の問い合わせを確認しました。",
        "副業・兼業には事前相談と会社承認が必要です。",
        "育児休業給付への影響があり得るため、人事労務チームで個別確認します。"
      ],
      evidenceSourceIds: ["source-work-rule", "source-chat-log", "source-childcare-policy"]
    }
  ],
  notifications: [
    {
      id: "notify-detected",
      audience: "hr",
      title: "就業規則の更新を確認しました",
      body: "関連する3件のマニュアルに更新候補があります。",
      actionLabel: "内容を確認"
    },
    {
      id: "notify-updated",
      audience: "all",
      title: "育児休業の申請手順を更新しました",
      body: "取得期間、申請期限、対象者の説明を最新の就業規則に合わせて更新しました。",
      actionLabel: "マニュアルを開く"
    },
    {
      id: "notify-chat",
      audience: "employee",
      title: "人事ヘルプデスク",
      body: "最新の社内マニュアルと参照元を表示しています。"
    }
  ]
};
