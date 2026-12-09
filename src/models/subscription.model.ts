import mongoose from "mongoose";

export interface ISubscription {
  subscriber: mongoose.Types.ObjectId;
  channel: mongoose.Types.ObjectId;
}

const subscriptionSchema = new mongoose.Schema<ISubscription>({
    subscriber: {
        type: mongoose.Schema.Types.ObjectId, // * One who is subscribing
        ref: "User",
        required: true
    }, 

    channel: {
        type: mongoose.Schema.Types.ObjectId, // * One who is being subscribed to
        ref: "User",
        required: true
    }
}, {timestamps: true});

const Subscription = mongoose.model<ISubscription>("Subscription", subscriptionSchema);

export default Subscription;