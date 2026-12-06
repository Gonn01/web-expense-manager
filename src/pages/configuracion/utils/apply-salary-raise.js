export function applySalaryRaise(base, percent) {
    const raised = base * (1 + percent / 100);
    if (raised <= 0) return 0;
    return Math.round(raised * 100) / 100;
}
