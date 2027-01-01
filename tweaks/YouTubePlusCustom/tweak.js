let enabled = true;
onSwitch(on => { enabled = on; applyAll(); });
onPrefs(() => applyAll());

function applyAll() {
  const hideTabs = enabled && pref("hideShorts");
  const hideLabels = enabled && pref("hideLabels");
  const hideBtns = enabled && pref("hideHeaderBtns");
  const purple = enabled && pref("purpleBar");

  // 1. Bottom Navigation Bar (Hide Shorts/Create/Explore & remove labels)
  for (const item of views("YTPivotBarItemView")) {
    const label = (item.accessibilityLabel() || "").toLowerCase();
    const isHiddenTab = label.includes("shorts") || label.includes("create") || label.includes("subscriptions");
    item.setHidden_(hideTabs && isHiddenTab ? 1 : 0);

    for (const sub of item.subviews()) {
      if (sub.isKindOfClass_(cls("UILabel"))) {
        sub.setHidden_(hideLabels ? 1 : 0);
      }
    }
  }

  // 2. Top Header Buttons (Hide Cast, Notifications, Voice Search)
  for (const btn of views("YTQTMButton")) {
    const label = (btn.accessibilityLabel() || "").toLowerCase();
    const isHeaderClutter = label.includes("cast") || label.includes("notification") || label.includes("voice");
    if (isHeaderClutter) {
      btn.setHidden_(hideBtns ? 1 : 0);
    }
  }

  // 3. Lavender-Purple Progress Bar (#B18CFE from your .plist)
  if (purple && cls("UIColor")) {
    const lavender = cls("UIColor").colorWithRed_green_blue_alpha_(0.694, 0.549, 0.996, 1.0);
    for (const bar of views("YTInlinePlayerBarView")) {
      if (bar.respondsToSelector_("setProgressBarColor:")) {
        bar.setProgressBarColor_(lavender);
      }
    }
  }
}

hook("YTPivotBarItemView", "didMoveToWindow", (self, orig) => {
  orig();
  applyAll();
});

hook("YTInlinePlayerBarView", "layoutSubviews", (self, orig) => {
  orig();
  applyAll();
});

after(1.0, applyAll);
