export interface IEngagement {
    pathname: string;
    user_id: string;
    event: string;
}

export interface IEngagementIn extends IEngagement {
    initDate: string
}

export interface IEngagementOut extends IEngagement {
    endDate: string
}